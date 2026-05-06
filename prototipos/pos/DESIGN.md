---
name: Argentum Management
colors:
  surface: '#fdf8f8'
  surface-dim: '#ddd9d8'
  surface-bright: '#fdf8f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f3f2'
  surface-container: '#f1edec'
  surface-container-high: '#ebe7e7'
  surface-container-highest: '#e5e2e1'
  on-surface: '#1c1b1b'
  on-surface-variant: '#444748'
  inverse-surface: '#313030'
  inverse-on-surface: '#f4f0ef'
  outline: '#747878'
  outline-variant: '#c4c7c7'
  surface-tint: '#5f5e5e'
  primary: '#1e1e1e'
  on-primary: '#ffffff'
  primary-container: '#333333'
  on-primary-container: '#9c9b9b'
  inverse-primary: '#c8c6c6'
  secondary: '#5a5e68'
  on-secondary: '#ffffff'
  secondary-container: '#dfe2ee'
  on-secondary-container: '#60646e'
  tertiary: '#1c1e1f'
  on-tertiary: '#ffffff'
  tertiary-container: '#313334'
  on-tertiary-container: '#9a9b9b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e4e2e1'
  primary-fixed-dim: '#c8c6c6'
  on-primary-fixed: '#1b1c1c'
  on-primary-fixed-variant: '#474747'
  secondary-fixed: '#dfe2ee'
  secondary-fixed-dim: '#c2c6d2'
  on-secondary-fixed: '#171c24'
  on-secondary-fixed-variant: '#424750'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c6'
  on-tertiary-fixed: '#1a1c1c'
  on-tertiary-fixed-variant: '#454747'
  background: '#fdf8f8'
  on-background: '#1c1b1b'
  surface-variant: '#e5e2e1'
typography:
  display:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '500'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1.0'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.0'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  sidebar_width: 260px
  container_max_width: 1440px
  gutter: 24px
  margin: 40px
  unit: 8px
---

## Brand & Style

The brand personality is rooted in the intersection of artisanal Argentinian heritage and contemporary luxury. This design system evokes a sense of quiet confidence, precision, and exclusivity. By prioritizing negative space and a restricted color palette, the UI steps back to allow the product photography—high-end silver and leather goods—to serve as the primary visual driver.

The style is a refined **Minimalism**. It utilizes architectural structural lines and a high-contrast typographic hierarchy to create a professional management environment that feels as premium as the retail experience. The aesthetic avoids unnecessary ornamentation, favoring "less but better" to ensure the user feels in control of a sophisticated operation.

## Colors

The palette is monochromatic and metallic, reflecting the raw materials of the trade. **Charcoal (#333333)** provides the structural anchor, used for primary text and high-importance UI boundaries. 

The **Silver** elements are executed through a range of cool grays. Interactive highlights and call-to-actions utilize a metallic-inspired silver tint that should be applied with restraint to maintain its "precious metal" impact. Backgrounds utilize a "Paper and Steel" approach: pure white for primary content areas and very light gray for systemic backgrounds and sidebar containers to provide subtle separation without heavy shadows.

## Typography

The typography uses **Inter**, a highly legible sans-serif designed for screens. In this design system, type is treated as a structural element. 

Headlines utilize a slightly tighter letter-spacing and heavier weights to command authority in the management interface. Body text is prioritized for legibility with generous line heights. A specific "Label-Caps" style is used for metadata, category tags, and sidebar headers to create a rhythmic, organized feel across dense data views.

## Layout & Spacing

The layout follows a **Fixed Sidebar** model tailored for a desktop management system. The sidebar remains docked to the left at a constant 260px, utilizing the "background_subtle" color to distinguish the navigation from the workspace.

The main content area employs a fluid 12-column grid within a maximum width container. Spacing is governed by an 8px rhythmic unit. Large "Macro-spacing" (40px+) is used between major sections to prevent the management tool from feeling cluttered, maintaining the high-end minimalist brand promise.

## Elevation & Depth

This design system avoids heavy drop shadows, opting instead for **Low-contrast outlines** and **Tonal layering**. Depth is communicated through 1px borders in "tertiary_color_hex" (#E5E5E5) or subtle shifts in background value.

When an element must appear elevated (such as a modal or a floating dropdown), use a highly diffused, low-opacity shadow (Color: #333333, Opacity: 4%, Blur: 20px). This "ambient" approach ensures the interface remains flat and architectural, reflecting the clean lines of silver jewelry.

## Shapes

The shape language is "Soft-Square." A minimal 4px radius (`roundedness: 1`) is applied to primary UI elements like buttons, input fields, and cards. This slight softening prevents the interface from feeling aggressive or overly technical while maintaining the professional, geometric integrity required for a premium brand. Larger components like modal containers may use `rounded-lg` (8px) for a more approachable feel during critical interactions.

## Components

### Buttons
Primary actions use a solid Charcoal (#333333) background with white text. Secondary actions use an outlined style with a 1px Silver (#A5A9B4) border. Hover states for all buttons should introduce a subtle metallic silver background shift or a slight darkening of the border.

### Sidebar Navigation
The sidebar uses a clean, vertical list. Active states are indicated by a Charcoal vertical bar (4px width) on the far left of the item and a bold weight for the text. Icons should be thin-stroke (2pt) to match the minimalist aesthetic.

### Cards & Data Tables
Inventory and order cards use a white background with a subtle 1px border (#E5E5E5). No shadows are used on cards by default. Tables should have generous cell padding (16px vertical) and use thin horizontal dividers only, avoiding vertical lines to keep the view open and airy.

### Input Fields
Inputs are minimalist: a 1px border on all sides that turns Charcoal upon focus. Labels always sit above the field in the "label-sm" typography style for clarity in management tasks.

### Status Chips
Status indicators (e.g., "In Stock", "Shipped") use the Charcoal text on a very light silver background, ensuring they are visible but do not distract from the primary product data.