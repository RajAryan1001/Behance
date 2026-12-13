# Design System

Defined in `tailwind.config.js` and `src/styles/index.css`.

## Colour tokens
| Token | Value | Use |
|---|---|---|
| `brand` | `#0057FF` | Primary buttons, links, appreciate |
| `brand-dark` | `#0047D1` | Hover |
| `brand-soft` | `#F5F8FF` | Soft button background, selected rows |
| `ink` | `#191919` | Text, dark buttons |
| `ink-soft` / `ink-mute` | `#696969` / `#959595` | Secondary / tertiary text |
| `line` | `#E8E8E8` | Borders & dividers |
| Dark mode | `neutral-950` bg, `neutral-900` surfaces | `darkMode: 'class'` on `<html>` |

## Typography
- **Archivo** (variable width, Google Fonts) as a free stand-in for the reference's Acumin Pro / Acumin Pro Wide. `.font-wide` = `font-stretch: 112%`; hero uses 125%.
- Measured from the reference at 1280px and reproduced: header 55px, nav 16px/600 with 2px active underline; hero 80px / 68px line-height, −4px tracking, subtitle 20px/30px; buttons 40px pills; browse bar 44px; category tiles 44px, 6px radius, 70% black scrim, 8px gap; cards 286×224 images (4px radius), 24px gutters, title 15px/700, stats 12px/700 with 16px icons, owner 13px.

## Components (CSS classes)
`btn-primary`, `btn-soft`, `btn-outline`, `btn-ghost`, `btn-dark`, `btn-danger` (+ `btn-sm`, `btn-lg`), `icon-btn`, `input`, `textarea`, `label`, `chip` / `chip-active`, `card`, `menu` / `menu-item`, `tab` / `tab-active`, `container-x`.

## React components
- Common: `Img` (lazy + gradient fallback), `Avatar`, `Logo`, `Modal`, `ModalRoot`, `Dropdown`, `Tabs`, `EmptyState`, `Toasts`, `DemoBadge`
- Layout: `Header`, `SearchBox`, `Footer`, `MainLayout`, `AuthLayout`
- Project: `ProjectCard`, `ProjectGrid` (grid/masonry + incremental loading), `FilterBar`, `CategoryStrip`, `BrowseSection`, `ProjectView`, `ProjectModalRoute`, `Comments`
- User: `CreatorCard`, `FollowButton`, `SkillPicker`
- Modals: save-to-moodboard, share, hire, message, apply, confirm, moodboard form, followers list

## Layout rules
- Header 64px sticky; browse bar sticky at `top-16`.
- Project grid: 1 / 2 / 3 / 4 / 5 columns at <640 / 640 / 1024 / 1280 / 1800px, 24px column gap, 32px row gap.
- Cover ratio `808/632`. Masonry alternates 4:5, 4:3, 1:1, 3:4.
- Radii: cards 12px, project images 4px, pills fully rounded.
- Motion: `fadeIn` 150ms, `slideUp` 200ms; image zoom on hover 500ms.
