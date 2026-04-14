# Design System Specification: The Financial Atelier

## 1. Overview & Creative North Star
**Creative North Star: "The Guided Sanctuary"**

This design system moves away from the anxiety-inducing "spreadsheet" aesthetic common in fintech. Instead, it adopts a high-end editorial approach—think boutique architectural journal meets personal concierge. We treat financial data not as a series of chores, but as a curated gallery of progress.

To break the "standard app" template, we employ **Intentional Asymmetry**. Large-scale typography sits offset against expansive whitespace, and elements overlap slightly to create a sense of tactile depth. We prioritize breathing room over information density, ensuring that young professionals feel a sense of calm and mastery when opening the interface.

---

## 2. Colors: The Tonal Landscape
We use a sophisticated palette that balances the authority of `primary` blues with the vitality of `secondary` and `tertiary` greens.

### The "No-Line" Rule
**Borders are forbidden for sectioning.** To define boundaries, you must use background color shifts. For example, a `surface-container-low` section should sit directly on a `surface` background. If you feel the urge to draw a line, use space or a shift in tone instead.

### Surface Hierarchy & Nesting
Think of the UI as stacked sheets of fine, semi-translucent vellum. 
- **Base Layer:** `surface` (#f8f9fa)
- **Secondary Sections:** `surface-container-low` (#f3f4f5)
- **Interactive Cards:** `surface-container-lowest` (#ffffff) to provide "pop" against the darker base.
- **Overlays/Modals:** `surface-container-highest` (#e1e3e4)

### The "Glass & Gradient" Rule
To elevate the "Budget" feel into "Wealth Management," use Glassmorphism for floating navigation bars or high-level summary widgets. 
- **Formula:** `surface-container-lowest` at 70% opacity + `backdrop-filter: blur(12px)`.
- **Signature Textures:** For primary CTAs (e.g., "Add Income"), apply a subtle linear gradient from `primary` (#0055d1) to `primary_container` (#3470ec) at a 135-degree angle. This adds a "soul" to the action that a flat hex code cannot provide.

---

## 3. Typography: Editorial Authority
We pair **Manrope** for high-impact displays with **Inter** for clinical data precision.

| Token | Font | Size | Intent |
| :--- | :--- | :--- | :--- |
| `display-lg` | Manrope | 3.5rem | Hero balances; high-impact "Good Morning" greetings. |
| `headline-md` | Manrope | 1.75rem | Major category headers (e.g., "Monthly Spending"). |
| `title-md` | Inter | 1.125rem | Card titles; secondary navigation labels. |
| `body-lg` | Inter | 1rem | Transaction descriptions; standard reading text. |
| `label-sm` | Inter | 0.6875rem | All-caps metadata; micro-labels for timestamps. |

**The Hierarchy Strategy:** Use `display-lg` for the "What" (The Number) and `label-sm` in a muted `on_surface_variant` for the "Context" (The Timeframe). This contrast makes the data feel curated rather than just listed.

---

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are too "heavy" for this system. We achieve lift through light.

*   **The Layering Principle:** Place a `surface-container-lowest` (#ffffff) card on top of a `surface-container` (#edeeef) background. The natural delta in brightness creates a "soft lift."
*   **Ambient Shadows:** If an element must float (like a FAB), use a shadow with a blur of `32px` and an opacity of `6%`, tinted with the `primary` color: `rgba(0, 85, 209, 0.06)`. 
*   **The "Ghost Border" Fallback:** If accessibility requires a stroke (e.g., on a high-contrast display), use the `outline_variant` token at **15% opacity**. A 100% opaque border is a failure of the system.

---

## 5. Components
All components utilize the **Roundedness Scale** (Default: `0.5rem`, Large: `1rem`, XL: `1.5rem`) to maintain an approachable, soft-touch feel.

### Buttons
*   **Primary:** Gradient of `primary` to `primary_container`. `xl` rounding (pill-shaped). White text.
*   **Secondary:** `surface-container-high` background with `on_surface` text. No border.
*   **Interaction:** On hover, increase the gradient saturation; on press, scale the button down to 98%.

### Cards & Lists
*   **Rule:** Forbid divider lines. 
*   **Implementation:** Use a `1.5rem` vertical spacing (gutter) between list items. For transaction lists, use a subtle background shift on alternating rows (`surface` vs `surface-container-low`) or simply rely on the negative space.

### Input Fields
*   **State:** Default fields use `surface-container-highest` background with a `none` border.
*   **Focus:** Transition to a `primary` "Ghost Border" (20% opacity) and shift the background to `surface-container-lowest`.

### Contextual Financial Components
*   **Balance Progress Bars:** Use `tertiary_container` for the track and a `tertiary` to `tertiary_fixed_dim` gradient for the fill. This "soft green" progress signifies growth without the "stop/go" aggression of standard utility colors.
*   **Micro-Trend Sparklines:** Use `0.125rem` thickness. If the trend is positive, use `secondary`; if negative, use `error`.

---

## 6. Do's and Don'ts

### Do:
*   **Embrace White Space:** If a screen feels "busy," increase the padding from `1rem` to `2rem`.
*   **Use Tonal Shifts:** Create hierarchy by placing lighter surfaces inside darker ones (e.g., a white card in a grey container).
*   **Align to the Type:** Let the baseline of your `display-lg` text dictate the start of your grid.

### Don't:
*   **Don't use 1px solid borders:** They create visual noise and make the app feel "boxed in."
*   **Don't use pure black:** Use `on_surface` (#191c1d) for text to keep the "friendly" professional vibe.
*   **Don't overcrowd:** If you have more than 5 transactions, use a "See All" secondary button rather than a long, scrolling list that breaks the layout's poise.