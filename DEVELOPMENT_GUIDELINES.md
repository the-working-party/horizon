# Horizon Theme Development Guidelines

## Overview

This document outlines the coding standards and development practices for the Horizon Shopify theme. All team members should follow these guidelines to maintain consistency and quality across the codebase.

## Core Principles

1. **Web-native first**: Leverage modern web standards without polyfills
2. **Performance-driven**: Every feature must meet strict performance requirements
3. **Server-rendered**: Business logic stays in Liquid templates, not client-side
4. **Progressive enhancement**: Functionality works without JavaScript, enhanced when available

## Project Structure

```
horizon/
├── src/                    # All theme source files
│   ├── assets/            # JavaScript, CSS, and type definitions
│   ├── blocks/            # Reusable Liquid block components
│   ├── config/            # Theme settings and configuration
│   ├── layout/            # Theme layouts
│   ├── locales/           # Internationalization files
│   ├── sections/          # Page sections
│   ├── snippets/          # Reusable Liquid snippets
│   └── templates/         # Page templates
├── DEVELOPMENT_GUIDELINES.md
├── README.md
├── package.json
└── release-notes.md
```

## JavaScript Guidelines

### File Structure
- Use ES6 modules with explicit imports
- One component per file
- File names match component names (kebab-case)

### Code Style
```javascript
// Import statements at top, organized by type
import { DeclarativeShadowElement } from '@theme/critical';
import { Component } from '@theme/component';
import { requestIdleCallback } from '@theme/utilities';

// JSDoc type definitions
/**
 * @typedef {Object} ComponentRefs
 * @property {HTMLElement} elementName - Description of the element
 */

// Class documentation
/**
 * Brief description of what this component does.
 *
 * @extends {Component<ComponentRefs>}
 */
class MyComponent extends Component {
  // Required refs declared upfront
  requiredRefs = ['elementName'];

  // Private fields with # prefix
  #privateField = null;

  // Public methods with JSDoc
  /**
   * Description of the method.
   *
   * @param {string} param - Parameter description
   * @returns {void}
   */
  publicMethod(param) {
    // Implementation
  }

  // Private methods
  #privateMethod() {
    // Implementation
  }
}
```

### Type Safety
- Use JSDoc for all type annotations
- Enable TypeScript checking via jsconfig.json
- Define types for all parameters and return values
- Use `@typedef` for complex types

### Event Handling
- Use declarative event handlers: `on:click="componentSelector/methodName"`
- Support data passing: `on:click="componentSelector/methodName?key=value"`
- Handle events efficiently at the document level

### Best Practices
- No inline comments unless absolutely necessary
- Prefer descriptive variable/function names over comments
- Use private fields (#) for internal state
- Implement `connectedCallback`, `disconnectedCallback`, and `updatedCallback` lifecycle methods
- Use `requestIdleCallback` for non-critical initialization

## Liquid Guidelines

### Documentation with Doc Tags

Every Liquid snippet and block file MUST include documentation using the `{% doc %}` tag. This enables automatic documentation generation and improves code maintainability. Sections and other Liquid files SHOULD include doc tags when they contain complex logic or reusable patterns.

#### Basic Structure
```liquid
{%- doc -%}
  Brief one-line description of what this snippet/section does.
  
  Detailed explanation if needed, describing the purpose,
  behavior, and any important implementation details.
  
  @param {type} name - Description of the parameter
  @param {type} [optional_name] - Optional parameters in square brackets
  @returns {type} - What this snippet outputs or renders
  
  @example
  {% render 'snippet-name', param1: value1, param2: value2 %}
  
  @since 1.0.0
  @see 'related-snippet-name'
{%- enddoc -%}
```

#### Documentation Standards

1. **Required Elements**:
   - Brief description (first line)
   - All parameters with types and descriptions
   - Optional parameters marked with square brackets

2. **Parameter Types**:
   ```liquid
   @param {string} text - Simple string parameter
   @param {number} count - Numeric value
   @param {boolean} enabled - True/false value
   @param {object} product - Shopify product object
   @param {array} items - Array of items
   @param {string[]} tags - Array of strings
   @param {object[]} variants - Array of objects
   ```

3. **Complex Documentation Example**:
   ```liquid
   {%- doc -%}
     Renders a product card with customizable layout and styling options.
     
     This snippet handles both regular products and placeholder states,
     supports quick-add functionality, and manages variant selection.
     
     @param {object} product - The Shopify product object to display
     @param {object} block - Block settings from the section schema
     @param {string} block.id - Unique identifier for the block
     @param {number} block.settings.product_card_gap - Gap between card elements
     @param {boolean} block.settings.show_vendor - Whether to display vendor name
     @param {string} [featured_media_aspect_ratio='portrait'] - Aspect ratio for media
     @param {boolean} [enable_quick_add=true] - Enable quick add to cart
     @param {string[]} [additional_classes] - Extra CSS classes to apply
     
     @returns {string} - Rendered HTML for the product card
     
     @example
     {% render 'product-card',
       product: product,
       block: block,
       featured_media_aspect_ratio: 'square',
       enable_quick_add: settings.quick_add
     %}
     
     @since 2.0.0
     @see 'product-card-gallery'
     @see 'quick-add-modal'
   {%- enddoc -%}
   ```

4. **Section Documentation**:
   ```liquid
   {%- doc -%}
     Hero section with customizable background and content positioning.
     
     Supports image and video backgrounds with overlay options.
     Content can be aligned to different positions within the hero area.
     
     @section
     @name Hero
     @class section-hero
     @settings {object} section.settings - Section configuration
     @settings {string} section.settings.heading - Main heading text
     @settings {string} section.settings.content_position - Content alignment
     @settings {string} section.settings.overlay_opacity - Background overlay strength
     
     @blocks {array} section.blocks - Content blocks within the hero
     @block {object} heading - Heading block type
     @block {object} text - Rich text block type
     @block {object} button - CTA button block type
     
     @example Section usage in templates/index.json
     
     @since 1.5.0
   {%- enddoc -%}
   ```

5. **Special Tags**:
   - `@deprecated {version} - Use 'new-snippet' instead`
   - `@todo - Description of future improvement`
   - `@throws - Describes error conditions`
   - `@requires - Dependencies or prerequisites`
   - `@performance - Performance considerations`

#### Documentation Generation Support

Structure your documentation to support future automated extraction:

1. **Consistent Formatting**:
   - One parameter per line
   - Consistent spacing and indentation
   - Clear type definitions

2. **Searchable Metadata**:
   ```liquid
   {%- doc -%}
     Product quick view modal component.
     
     @component quick-view
     @category modals
     @tags product, modal, ajax
     @status stable
   {%- enddoc -%}
   ```

3. **Cross-References**:
   - Use `@see` for related components
   - Link dependencies with `@requires`
   - Note parent/child relationships

### Code Organization
```liquid
{% liquid
  # Variable assignments first
  assign has_feature = false
  if settings.feature_enabled
    assign has_feature = true
  endif

  # Complex logic separated
  assign variant_to_link = product.selected_or_first_available_variant
  
  # Conditional checks
  assign onboarding = false
  if product.id == empty
    assign onboarding = true
  endif
%}
```

### Best Practices
- Use `{%- -%}` to control whitespace
- Prefer `{% liquid %}` blocks for complex logic
- Keep logic in Liquid, not JavaScript
- Use meaningful variable names
- Avoid deep nesting (max 3 levels)

## CSS Guidelines

### Structure
```css
/* Component styles grouped together */
.component-name {
  /* Layout properties first */
  display: flex;
  position: relative;
  
  /* Then sizing */
  width: 100%;
  height: auto;
  
  /* Then visual properties */
  color: var(--color-foreground);
  background: var(--color-background);
  
  /* Then animations/transitions */
  transition: transform var(--hover-transition-duration);
}
```

### Custom Properties
- Use CSS custom properties for all theme values
- Follow naming convention: `--category-subcategory-property`
- Examples:
  - Colors: `--color-foreground`, `--color-background`
  - Spacing: `--spacing-small`, `--spacing-large`
  - Typography: `--font-size-body`, `--font-weight-bold`

### Best Practices
- Mobile-first responsive design
- Use semantic HTML elements
- Leverage CSS Grid and Flexbox
- Avoid `!important`
- Use `will-change` sparingly for performance

## Component Architecture

### Web Components
- Extend from `Component` base class
- Use `DeclarativeShadowElement` when shadow DOM is needed
- Implement proper lifecycle methods
- Use refs system for element references

### Component Communication
- Use custom events for parent-child communication
- Keep components loosely coupled
- Pass data through attributes or properties

## Adding New Blocks

### Block Types Overview

1. **Section Blocks** - Used within sections, defined in section schemas
2. **Static Blocks** - Permanent blocks that can't be removed/reordered
3. **App Blocks** - Created by apps (not covered here)

### Creating a New Block

#### 1. Define Block Schema

Add to the section's schema where the block will be used:

```json
{
  "blocks": [
    {
      "type": "product_card",
      "name": "Product card",
      "limit": 12,
      "settings": [
        {
          "type": "product",
          "id": "product",
          "label": "Product"
        },
        {
          "type": "checkbox",
          "id": "show_vendor",
          "label": "Show vendor",
          "default": true
        },
        {
          "type": "select",
          "id": "image_ratio",
          "label": "Image ratio",
          "options": [
            {
              "value": "portrait",
              "label": "Portrait"
            },
            {
              "value": "square",
              "label": "Square"
            }
          ],
          "default": "portrait"
        }
      ]
    }
  ]
}
```

#### 2. Create Block Liquid File

Create file in `/src/blocks/` directory with underscore prefix:

```liquid
{%- doc -%}
  Product card block for displaying a single product.
  
  This block renders a product with customizable display options
  including vendor visibility and image aspect ratio.
  
  @param {object} block - The block object from section schema
  @param {string} block.id - Unique block identifier
  @param {object} block.settings - Block configuration settings
  @param {object} block.settings.product - Selected product to display
  @param {boolean} block.settings.show_vendor - Whether to show product vendor
  @param {string} block.settings.image_ratio - Image aspect ratio (portrait/square)
  
  @example
  {% render 'block', type: 'product_card', block: block %}
  
  @since 3.0.0
  @see 'product-card'
{%- enddoc -%}

{% liquid
  assign product = block.settings.product
  assign show_vendor = block.settings.show_vendor
  assign image_ratio = block.settings.image_ratio
  
  # Default to placeholder if no product selected
  if product == blank
    assign product = null
  endif
%}

<div class="block-product-card" {{ block.shopify_attributes }}>
  {% render 'product-card',
    product: product,
    show_vendor: show_vendor,
    featured_media_aspect_ratio: image_ratio,
    block: block
  %}
</div>
```

#### 3. Block Targeting and Placement

Use `target` to control where blocks can be added:

```json
{
  "target": "section",
  "blocks": [
    {
      "type": "announcement",
      "name": "Announcement",
      "target": ["header", "div.announcements"]
    }
  ]
}
```

Target options:
- `"section"` - Can be added anywhere in the section (default)
- `["header", "footer"]` - Only in header or footer elements
- `["div.content", "aside"]` - Only in divs with class "content" or aside elements

#### 4. Static Blocks

For blocks that should always be present:

```json
{
  "blocks": [
    {
      "type": "collection_title",
      "name": "Collection title",
      "limit": 1,
      "static": true
    }
  ]
}
```

Static blocks:
- Cannot be removed or reordered by merchants
- Always render in their defined position
- Useful for essential structural elements

#### 5. Dynamic Sources

Enable dynamic data binding in block settings:

```json
{
  "type": "text",
  "id": "heading",
  "label": "Heading",
  "default": "Featured Product"
}
```

This automatically supports dynamic sources when available for the resource type.

#### 6. Block JavaScript

If the block needs JavaScript functionality:

```javascript
/**
 * Product card block interactive features.
 *
 * @extends {Component<ProductCardBlockRefs>}
 */
class ProductCardBlock extends Component {
  connectedCallback() {
    super.connectedCallback();
    // Block-specific initialization
  }
}

customElements.define('product-card-block', ProductCardBlock);
```

### Block Development Checklist

- [ ] Block schema defined in parent section
- [ ] Liquid file created in `/src/blocks/` with underscore prefix
- [ ] Comprehensive doc tag with all parameters
- [ ] Proper block.shopify_attributes inclusion
- [ ] Target restrictions defined if needed
- [ ] Static block setting if applicable
- [ ] JavaScript component if interactive
- [ ] Tested in theme editor
- [ ] Verified with different settings combinations
- [ ] Responsive design implemented
- [ ] Accessibility requirements met

### Best Practices

1. **Naming Conventions**:
   - Block type: `snake_case` (e.g., `product_card`)
   - Block file: `_kebab-case.liquid` (e.g., `_product-card.liquid`)
   - Block name: Title case in schema (e.g., "Product card")

2. **Reusability**:
   - Create blocks that can work in multiple sections
   - Use consistent settings across similar blocks
   - Leverage existing snippets and components

3. **Performance**:
   - Lazy load images and media
   - Minimize JavaScript initialization
   - Use CSS for animations when possible

4. **Merchant Experience**:
   - Clear, descriptive setting labels
   - Sensible defaults
   - Helpful info text for complex settings
   - Logical setting organization

## Performance Guidelines

1. **Lazy Loading**
   - Images: Use native `loading="lazy"`
   - Components: Load non-critical components on demand
   - Use Intersection Observer for viewport-based loading

2. **Asset Optimization**
   - Minimize JavaScript bundles
   - Use critical CSS inline
   - Defer non-critical resources

3. **Render Performance**
   - Minimize DOM manipulations
   - Use CSS transforms for animations
   - Batch DOM updates

## Testing Approach

- Manual testing across browsers and devices
- Use Theme Check for Liquid validation
- TypeScript checking for JavaScript
- Performance testing with Lighthouse

## Version Control

### Commit Messages
- Use conventional commits format
- Examples:
  - `feat: add product quick view`
  - `fix: resolve cart drawer animation`
  - `perf: optimize image loading`

### Branch Strategy
- `main` branch may contain unreleased features
- Create feature branches from `main`
- Pull latest changes regularly

## Code Formatting & Linting

### Prettier for Liquid
The project uses [@shopify/prettier-plugin-liquid](https://github.com/Shopify/theme-tools/tree/main/packages/prettier-plugin-liquid) for consistent Liquid formatting.

To format files:
```bash
# Format all Liquid files
npm run format

# Check formatting without writing
npm run format:check

# Format JavaScript files
npm run format:js

# Format all files
npm run format:all
```

### Linting

The project uses two linting tools:
1. **Theme Check** - Shopify's official theme linter
2. **Custom Doc Tag Checker** - Ensures snippets and blocks have documentation

Run linting:
```bash
# Run all linters
npm run lint

# Run Theme Check only
npm run lint:theme

# Run doc tag checker only
npm run lint:docs

# Auto-fix Theme Check issues
npm run lint:fix
```

#### Doc Tag Validation
The custom doc tag checker (`scripts/check-doc-tags.js`) ensures:
- All files in `src/snippets/` have `{% doc %}` tags
- All files in `src/blocks/` have `{% doc %}` tags
- Doc tags follow the proper format

#### Theme Check Configuration
Theme Check is configured in `.theme-check.yml` to:
- Enforce Shopify best practices
- Check for performance issues
- Validate Liquid syntax
- Ensure proper schema structure

### Pre-commit Workflow
Before committing:
1. Run `npm run format:all` to format code
2. Run `npm run lint` to check for issues
3. Fix any reported problems
4. Run tests if applicable

Configure your editor to format on save and show linting errors inline for the best experience.

## Accessibility

- Semantic HTML structure
- ARIA labels where needed
- Keyboard navigation support
- Screen reader compatibility
- Color contrast compliance

## Browser Support

- Target evergreen browsers
- Progressive enhancement for older browsers
- No polyfills - use feature detection
- Test on latest 2 versions of major browsers

## Code Review Checklist

Before submitting code:
- [ ] Follows JavaScript type annotations
- [ ] Includes comprehensive Liquid doc tags for all snippets and blocks
- [ ] Doc tags include all parameters with types
- [ ] Doc tags include examples where applicable
- [ ] CSS uses custom properties
- [ ] No inline comments unless critical
- [ ] Performance impact considered
- [ ] Accessibility requirements met
- [ ] Cross-browser tested
- [ ] Theme Check passes
- [ ] TypeScript checking passes