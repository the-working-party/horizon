#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// ANSI color codes
const colors = {
	red: '\x1b[31m',
	green: '\x1b[32m',
	yellow: '\x1b[33m',
	blue: '\x1b[34m',
	reset: '\x1b[0m'
};

// Paths to check
const SNIPPETS_PATH = 'src/snippets/**/*.liquid';
const BLOCKS_PATH = 'src/blocks/**/*.liquid';

// Regex to match doc tags
const DOC_TAG_REGEX = /\{%-?\s*doc\s*-?%\}[\s\S]*?\{%-?\s*enddoc\s*-?%\}/;

// Files to exclude from checks
const EXCLUDE_PATTERNS = [
	// Add any files that should be excluded from doc tag checks
];

/**
 * Check if a file contains a doc tag
 * @param {string} filePath - Path to the file
 * @returns {boolean} - Whether the file contains a doc tag
 */
function hasDocTag(filePath) {
	try {
		const content = fs.readFileSync(filePath, 'utf8');
		return DOC_TAG_REGEX.test(content);
	} catch (error) {
		console.error(`${colors.red}Error reading file ${filePath}: ${error.message}${colors.reset}`);
		return false;
	}
}

/**
 * Check if a file should be excluded
 * @param {string} filePath - Path to the file
 * @returns {boolean} - Whether the file should be excluded
 */
function shouldExclude(filePath) {
	return EXCLUDE_PATTERNS.some(pattern => filePath.includes(pattern));
}

/**
 * Get all files matching a glob pattern
 * @param {string} pattern - Glob pattern
 * @returns {string[]} - Array of file paths
 */
function getFiles(pattern) {
	return glob.sync(pattern, { nodir: true });
}

/**
 * Check files for missing doc tags
 * @param {string} pattern - Glob pattern for files to check
 * @param {string} type - Type of files being checked (for logging)
 * @returns {string[]} - Array of files missing doc tags
 */
function checkFiles(pattern, type) {
	const files = getFiles(pattern);
	const missingDocTags = [];

	console.log(`\n${colors.blue}Checking ${type}...${colors.reset}`);

	files.forEach(file => {
		if (shouldExclude(file)) {
			return;
		}

		if (!hasDocTag(file)) {
			missingDocTags.push(file);
		}
	});

	return missingDocTags;
}

/**
 * Main function
 */
function main() {
	console.log(`${colors.blue}=== Liquid Doc Tag Checker ===${colors.reset}`);
	console.log('Checking for doc tags in snippets and blocks...\n');

	const missingInSnippets = checkFiles(SNIPPETS_PATH, 'snippets');
	const missingInBlocks = checkFiles(BLOCKS_PATH, 'blocks');

	const totalMissing = missingInSnippets.length + missingInBlocks.length;

	// Report results
	console.log(`\n${colors.blue}=== Results ===${colors.reset}`);

	if (totalMissing === 0) {
		console.log(`${colors.green}✓ All snippets and blocks have doc tags!${colors.reset}`);
		process.exit(0);
	} else {
		console.log(`${colors.red}✗ Found ${totalMissing} files missing doc tags:${colors.reset}\n`);

		if (missingInSnippets.length > 0) {
			console.log(`${colors.yellow}Snippets missing doc tags:${colors.reset}`);
			missingInSnippets.forEach(file => {
				console.log(`  ${colors.red}✗${colors.reset} ${file}`);
			});
		}

		if (missingInBlocks.length > 0) {
			console.log(`\n${colors.yellow}Blocks missing doc tags:${colors.reset}`);
			missingInBlocks.forEach(file => {
				console.log(`  ${colors.red}✗${colors.reset} ${file}`);
			});
		}

		console.log(`\n${colors.yellow}Add doc tags to these files following the guidelines in DEVELOPMENT_GUIDELINES.md${colors.reset}`);
		process.exit(1);
	}
}

// Run the checker
main();