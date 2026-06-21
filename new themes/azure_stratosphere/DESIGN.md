# Design System Document: The Editorial Intelligence Framework

## 1. Overview & Creative North Star
**Creative North Star: "The Cognitive Gallery"**
This design system moves beyond the "SaaS dashboard" trope, positioning SlideAI as an elite editorial tool. The aesthetic is rooted in **Structural Fluidity**—a philosophy that rejects rigid, boxed-in layouts in favor of expansive white space, intentional asymmetry, and layered depth. We are not just building a tool; we are curate-ing a canvas where AI intelligence meets high-end publishing. By utilizing "The No-Line Rule," we create a seamless, liquid interface that feels more like a premium digital lookbook than a spreadsheet.

## 2. Color Strategy
Our palette is a sophisticated interplay of high-performance blues and atmospheric neutrals. We treat color as a functional signal, not just decoration.

### The Palette
- **Core Primaries:** `primary` (#004ac6) for high-intent actions; `primary_container` (#2563eb) for brand-heavy structural backgrounds.
- **Atmospheric Neutrals:** `surface` (#f8f9ff) serves as our "clean air." `surface_container_lowest` (#ffffff) is reserved for the highest-priority content "plates."
- **Tonal Shifts:** We use `surface_container_low` (#eff4ff) through `highest` (#d5e3fc) to create logical groupings.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders (`outline`) for sectioning content. 
- **Method:** Define boundaries solely through background shifts. A card should be a `surface_container_lowest` (#ffffff) shape sitting on a `surface_container_low` (#eff4ff) background.
- **Glass & Gradient:** For hero sections or floating AI sidebars, use "Glassmorphism." Apply `surface` at 70% opacity with a `24px` backdrop-blur. 
- **Signature Glow:** Use a linear gradient from `primary` (#004ac6) to `secondary` (#0058be) at 135° for primary CTAs to add a "lithographic" depth.

## 3. Typography: The Editorial Scale
We lead with **Inter**, but we use its variable weights to mimic the hierarchy of a premium broadsheet.

| Level | Token | Size | Weight | Character Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display** | `display-lg` | 3.5rem | 700 | -0.02em | Hero statements only. |
| **Headline**| `headline-md`| 1.75rem | 600 | -0.01em | Section introductions. |
| **Title**   | `title-lg`    | 1.375rem| 500 | 0 | Card headers and modal titles. |
| **Body**    | `body-lg`     | 1rem | 400 | +0.01em | Primary reading content. |
| **Label**   | `label-md`    | 0.75rem | 600 | +0.05em | Uppercase; navigation and tags. |

**The Asymmetry Principle:** In hero sections, pair a `display-lg` headline with an offset `body-lg` paragraph. Do not center-align everything; allow the "eye-path" to travel across the negative space.

## 4. Elevation & Depth
In this design system, depth is "baked in" to the background, not slapped on with shadows.

- **Tonal Layering:** 
    1. Base: `surface` (#f8f9ff)
    2. Section: `surface_container_low` (#eff4ff)
    3. Content Plate: `surface_container_lowest` (#ffffff)
- **The Ambient Shadow:** When a floating element (like an AI suggestion popover) is required, use a `0 20px 40px` shadow with 6% opacity, tinted with `primary` (#004ac6) rather than pure black.
- **Ghost Borders:** If accessibility requires a stroke, use `outline_variant` at 15% opacity. Never use a 100% opaque border.

## 5. Components

### Buttons & Interaction
- **Primary CTA:** Gradient fill (`primary` to `secondary`), `DEFAULT` (0.5rem) roundedness. No border. On hover, increase the elevation through a subtle 4% brightness increase.
- **Secondary:** Surface-tinted. Use `primary_fixed` (#dbe1ff) background with `on_primary_fixed` (#00174b) text.
- **Tertiary:** Ghost style. No background, `primary` text. Use a 1px `outline_variant` at 10% opacity that only appears on hover.

### Content Cards
- **Construction:** Use `surface_container_lowest` (#ffffff) with `xl` (1.5rem) corner radius. 
- **The "No-Divider" Rule:** In lists within cards, never use horizontal lines. Use `spacing-6` (1.5rem) to separate items. If separation is visually required, use a subtle background fill on every second item (`surface_container_low`).

### Input Fields
- **State:** `surface_container_low` background with a `sm` (0.25rem) radius.
- **Focus:** Transition the background to `surface_container_lowest` and apply a 2px "Ghost Border" of `primary` at 30% opacity.

### Signature Component: The "Slide Preview" Plate
- **Style:** Use a `surface_dim` (#ccdbf3) backdrop with a high-blur (40px) "Glassmorphism" overlay. This creates a stage-like effect for the AI-generated content.

## 6. Do’s and Don’ts

### Do:
- **Use "Active Negative Space":** If a section feels crowded, increase spacing to `spacing-16` (4rem) before adding a border.
- **Layer with Purpose:** Always ensure your "plate" (`lowest`) is lighter than your "table" (`low`).
- **Typography as Graphic:** Allow large typography to overlap with subtle background gradients.

### Don’t:
- **Avoid Box-Shadow Overuse:** Never use shadows on flat-page elements; only on elements that physically "float" (modals, dropdowns).
- **Prohibit Pure Black:** Never use #000000. Use `on_surface` (#0d1c2e) for maximum legibility without the "harshness" of digital black.
- **No Heavy Dividers:** Avoid `1px #E2E8F0` borders between list items. Use white space. It is more expensive, more premium, and more breathable.