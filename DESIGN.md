# Design Brief

## Direction

MediRemind — Healthcare dashboard with light green medical theme, card-based layout, sidebar navigation for medicines, appointments, and adherence tracking.

## Tone

Refined healthcare minimalism with trustworthy, calm aesthetic and distinctive light green primary accent replacing expected blue/teal conventions.

## Differentiation

Medical green-focused palette (L 0.62 C 0.16 H 160) across all health indicators, chart colors, and interactive states creates instant healthcare identity without sterile blue defaults.

## Color Palette

| Token          | OKLCH              | Role                                      |
| -------------- | ------------------ | ----------------------------------------- |
| background     | 0.98 0.008 230     | Off-white base for spacious, airy feel   |
| foreground     | 0.18 0.015 230     | Deep cool grey for text contrast         |
| card           | 1.0 0.004 230      | Pure white for elevated card surfaces    |
| primary        | 0.62 0.16 160      | Medical green for health, adherence      |
| accent         | 0.62 0.16 160      | Matches primary for consistency           |
| muted          | 0.94 0.008 230     | Subtle grey for disabled/secondary states |
| destructive    | 0.55 0.22 25       | Red for delete/warning actions            |
| chart-1 to -5  | Greens, teals 160H | Weekly adherence bar chart colors         |

## Typography

- Display: Space Grotesk — headings, dashboard titles, medical terminology emphasis
- Body: General Sans — navigation, labels, body copy, medical content
- Mono: JetBrains Mono — timestamps, dosage amounts, technical data
- Scale: Hero `text-4xl md:text-5xl font-bold`, H2 `text-2xl font-semibold`, Label `text-sm font-semibold`, Body `text-base`

## Elevation & Depth

Cards use subtle 1–2px shadows with cool undertone, sidebar elevated with clean border only, main content on neutral background creates depth through surface changes, no layered depth effects.

## Structural Zones

| Zone    | Background       | Border           | Notes                                              |
| ------- | ---------------- | ---------------- | -------------------------------------------------- |
| Header  | sidebar-primary  | None             | Sidebar: light background, dark text, clean lines |
| Content | background       | muted border     | Neutral off-white, cards on light green accents   |
| Chart   | card             | border/30        | Bar chart with green palette, subtle shadow       |
| Footer  | secondary        | border           | Spacious padding, muted text                      |

## Spacing & Rhythm

Card stack 24px gaps, 16px internal card padding, 12px form field spacing, section breaks 32px, navigation items 8px rounded with 12px padding — spacious, healthcare-appropriate density.

## Component Patterns

- Buttons: Primary green with rounded corners 6px, secondary white with border, hover state 5% darker L value
- Cards: White background, subtle border, 1–2px shadow, 16px padding, rounded 8px
- Badges: Light green background on white, medical green text for active pills
- Sidebar items: Hover state with light green background, active state with green left border accent

## Motion

- Entrance: Fade-in 0.3s on card load, slide-in from left on sidebar navigation
- Hover: Smooth transition 0.3s on all interactive elements, background color ease
- Decorative: None — focus on functional clarity over animation

## Constraints

- No full-page gradients or ambient effects — card-based surfaces only
- No shadow depth > 8px lightness — keep subtle and healthcare-appropriate
- Always use green-shifted hues for chart/data visualization, never rainbow palettes
- Maintain 18px minimum text size for body, 24px minimum for interactive targets

## Signature Detail

Light medical green primary (H 160) across all health indicators, charts, and CTAs creates instant healthcare identity — a subtle but deliberate departure from tech industry defaults that makes MediRemind instantly recognizable.
