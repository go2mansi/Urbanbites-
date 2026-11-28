---
name: Urban Bites
colors:
  surface: '#fff8f7'
  surface-dim: '#ebd5d7'
  surface-bright: '#fff8f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fff0f1'
  surface-container: '#ffe9eb'
  surface-container-high: '#fae3e5'
  surface-container-highest: '#f4dddf'
  on-surface: '#24181a'
  on-surface-variant: '#574144'
  inverse-surface: '#3b2d2f'
  inverse-on-surface: '#ffecee'
  outline: '#8b7174'
  outline-variant: '#debfc2'
  surface-tint: '#ac2e4f'
  primary: '#aa2c4e'
  on-primary: '#ffffff'
  primary-container: '#cb4565'
  on-primary-container: '#fffdff'
  inverse-primary: '#ffb2bd'
  secondary: '#8c4b57'
  on-secondary: '#ffffff'
  secondary-container: '#fdaab7'
  on-secondary-container: '#793c47'
  tertiary: '#006c33'
  on-tertiary: '#ffffff'
  tertiary-container: '#008842'
  on-tertiary-container: '#fefffa'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd9de'
  primary-fixed-dim: '#ffb2bd'
  on-primary-fixed: '#400014'
  on-primary-fixed-variant: '#8b1239'
  secondary-fixed: '#ffd9de'
  secondary-fixed-dim: '#ffb2bd'
  on-secondary-fixed: '#390916'
  on-secondary-fixed-variant: '#703440'
  tertiary-fixed: '#8bf9a6'
  tertiary-fixed-dim: '#6fdc8c'
  on-tertiary-fixed: '#00210b'
  on-tertiary-fixed-variant: '#005225'
  background: '#fff8f7'
  on-background: '#24181a'
  surface-variant: '#f4dddf'
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-tablet: 2rem
  margin-desktop: 3rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system channels an appetizing, energetic, and modern food-discovery mindset. It balances contemporary food-tech velocity with rich, tactile editorial warmth. The aesthetic rejects sterile tech minimalism in favor of lush gastronomy, combining soft organic silhouettes, mouth-watering saturation, and playful personality without descending into juvenile tropes.

The design movement merges **Modern Warmth** with **Tactile Soft-Pop**:
- **Plush Tactility:** Interactive surfaces use pillowy geometry, soft diffused warm cast-shadows, and deep tactile borders that encourage physical touch on handheld devices.
- **Editorial Appetite:** Typographic scale contrasts punchy, sculptural display typography against razor-sharp humanist body text to mirror culinary journals and contemporary culinary periodicals.
- **Micro-Delight:** Mascot moments (Biti the Strawberry), scratch-to-reveal surprise containers, and animated discovery chips transform utilitarian searching into an open-ended culinary adventure.

## Colors

The palette draws inspiration from fresh farmers' markets, confectionery glazes, and warm pastry kitchens. Light mode serves as the primary canvas to preserve a daytime sidewalk-café ambience.

### Palette Architecture
- **Primary / Accent (Deep Rose Pink — `#CD4767`):** The signature brand identifier. Used for decisive call-to-actions, active states, key interactive indicators, and primary visual anchors. Use deep rose for pressed/hover states to guarantee AAA legibility on light fields.
- **Secondary / Warmth (Muted Rose — `#A9636F`):** Acts as the bridge between energy and comfort. Used for category backdrops, secondary badges, and warmth gradients.
- **Tertiary / Botanical (Forest Green — `#008842`):** Highlights discovery tokens, curated badges, reviews, rating stars, and fresh produce highlights.
- **Base Surfaces:** Foundation layers avoid stark digital white (`#FFFFFF` reserved strictly for elevated card faces). Base canvas rests on warm neutral tones. Muted structural backdrops employ soft rose mists.
- **Typography & Dark Elements (Warm Neutral Taupe — `#857375`):** A soft neutral that prevents visual fatigue while maintaining accessible contrast.

## Typography

The type system blends structural geometric display forms with an open, humanist text face.

- **Headlines (Epilogue):** Chosen for its sculptural, editorial presence. Its tight tracking, distinct terminals, and organic geometric weight anchor restaurant titles, hero promotions, and curation hooks.
- **Body & Controls (Plus Jakarta Sans):** Selected for high legibility at dense mobile viewports, round counter-forms, and warm geometric cadence. Medium and semi-bold weights maintain legibility across soft-toned background surfaces.
- **Editorial Styling Notes:** 
  - Never set display styles in all-caps; retain natural sentence case to support an open, conversational tone.
  - Pair promotional microcopy and companion notes from Biti with expressive angled rotations (-2deg to 1.5deg) and warm highlight underlays.

## Layout & Spacing

The layout adopts an **adaptive fluid-rail grid** designed mobile-first, ensuring high thumb reachability, frictionless scroll inertia, and seamless transition to multi-column arrangements on wide displays.

### Layout Grid Architecture
- **Mobile (< 768px):** 4-column fluid layout with `1rem` margins and `1rem` gutters. Content containers feature negative bleed margins (`-1rem`) for horizontal scrolling food discovery carousels.
- **Tablet (768px – 1024px):** 8-column layout with `2rem` margins and `1.25rem` gutters. Splits search filters and culinary feeds into parallel interactive planes.
- **Desktop (> 1024px):** 12-column layout maxing out at `1280px` canvas width, framed by dynamic centering margins (`margin-desktop: 3rem`) and `1.5rem` gutters.

### Spatial Rhythms
- Base all padding and margin decisions on an 8-point harmonic rhythm (with `4px` sub-rhythms for dense UI labels and badges).
- Maintain generous interior card breathing space: no critical content should sit closer than `1rem` (`space-md`) to card perimeters.
- Preserve persistent mobile safe zones (`space-xl` + 64px) at view bases to prevent content occlusion by the bottom app bar navigation.

## Elevation & Depth

Visual hierarchy operates on warm, pillowy depth rather than neutral gray digital dropshadows. Surfaces simulate tactile, natural light casting warm, chromatic reflections.

### Surface Tiers & Depth Strategy
- **Ground Floor (Base Canvas):** Flat, soft tones. Houses broad category backdrops and structural sectioning.
- **Tier 1 (Surface Cards & Lists):** Crisp `#FFFFFF` resting on a dual-diffused warm ambient shadow.
- **Tier 2 (Floating Modals, Drawers & Bottom App Bar):** Sits visually detached from the document root, accompanied by a subtle backdrop blur (`backdrop-filter: blur(16px)`).
- **Tier 3 (Tactile Press / Active Elements):** Deepened direct shadows simulating physical depression downward on click or tap gestures.

## Shapes

The design system embraces an expressive, welcoming shape vocabulary defined by organic pill outlines, extra-large rounded card bodies, and continuous curvature.

- **Primary Geometry (`roundedness: 3`):** Core interactive triggers, pill tags, buttons, and navigation badges default to pure capsule pill outlines (`rounded-full` / `9999px`).
- **Cards and Modals:** Feature extra-soft visual radii: standard cards employ `1.5rem` (`rounded-2xl`), while featured discovery containers, promo banners, and bottom sheets use expansive `2rem` (`rounded-3xl`) bounds.
- **Visual Rhythm:** Avoid harsh straight transitions. When photographic culinary banners sit flush inside cards, their inner corners conform exactly to parent container radii minus border thickness.

## Components

### Buttons
- **Primary:** Deep Rose Pink (`#CD4767`) base, text in pure white (`#FFFFFF`), full pill radius (`rounded-full`). Includes gentle warm glow shadow.
- **Secondary:** Surface with high contrast text.
- **Tertiary / Ghost:** Transparent background, accent text, no border.

### Chips & Filter Pills
- Pill-shaped (`rounded-full`), `space-xs` vertical and `space-md` horizontal padding.
- Unselected and selected states dynamically shift backgrounds with animated feedback on tap.

### Food Adventure & Restaurant Cards
- Built on `#FFFFFF` base, `rounded-2xl` or `rounded-3xl`, surrounded by warm ambient shadows.
- Media area retains a 4:3 or 16:9 ratio with rounded top corners matching the outer card profile.

### Form Inputs & Search Fields
- Enclosed in `rounded-2xl` containers using soft tinted backgrounds without harsh stroke outlines.
- Focus state reveals a smooth ring in primary color and switches background to pure white.

### Interactive Choice Cards & Quiz Radios
- Replaces traditional radio dots with full interactive tiles for meal choice, spice levels, and dietary preferences.
- Active/selected state features a solid accent stroke and dynamic checkmark badge.

### Surprise & Reveal Scratch Cards
- Specially formatted discovery modules containing secret discounts and mystery chef specials.

### Bottom App Bar
- Fixed, floating bottom console suspended `1rem` above screen bottom with a `rounded-full` pill structure.
- Utilizes an ultra-clean frosted glass surface (`rgba(255, 255, 255, 0.88)` with `blur(20px)`).