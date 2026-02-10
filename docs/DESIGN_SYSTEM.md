# naaya - Design System & Code Standards

## Colors (Palette)
Defined in `tailwind.config.js` under `colors.naaya`.

| Color Name | Hex | Usage |
| :--- | :--- | :--- |
| **naaya-cream** | `#fffce8` | Primary background, light sections |
| **naaya-terracotta** | `#e94e16` | Primary action color, buttons, highlights |
| **naaya-terracotta-light** | `#ff5e23` | Hover state for buttons (brighter) |
| **naaya-terracotta-dark** | `#d6410d` | Hover state for text links or darker contexts |
| **naaya-dark** / **green** | `#1a281f` | Text, deep backgrounds, footer |
| **naaya-sand** / **sage** | `#f6deae` | Secondary accents, decorative elements |
| **naaya-clay** | `#dcb8a3` | Tertiary accents |

## Typography
Fonts are loaded via Google Fonts in `index.html`.

| Type | Font Family | Tailwind Class | Usage |
| :--- | :--- | :--- | :--- |
| **Headings** | Quicksand | `font-heading` | All titles (H1-H6), labels, buttons |
| **Body** | System (Sans-Serif) | `font-sans` | Paragraphs, long text |

### Usage Rules:
- Always use `font-heading` for semantic headings (`<h1>`, `<h2>`, etc.).
- Always use `font-sans` (default) for body text.
- Do not hardcode `font-family` in CSS; use utility classes.

## Buttons
Standard button styles:
- **Primary:** `bg-naaya-terracotta text-white rounded-xl font-bold hover:bg-naaya-terracotta-light transition-all shadow-lg hover:shadow-xl`
- **Secondary:** `bg-transparent border-2 border-naaya-dark text-naaya-dark rounded-xl font-bold hover:bg-naaya-dark hover:text-naaya-cream transition-colors`

## Spacing & Layout
- Use standard Tailwind spacing (e.g., `p-4`, `m-6`, `gap-4`).
- Section padding: `py-16 md:py-24` for consistent vertical rhythm.
- Max width: `max-w-7xl mx-auto px-4 md:px-6` for main containers.

## Icons
- Use simple SVG icons matching the `naaya-dark` or `naaya-terracotta` colors.
- Stroke width: 1.5 or 2 usually.

## Tracking & Integrations
- **Google Tag Manager (GTM):** Centralized in `index.html` (ID: `GTM-5MPD84SJ`).
- **Events:** Use `(window as any).dataLayer.push({ event: 'event_name', ... })`.
- **Consent:** Managed by Axeptio (via GTM/index.html).
- **Forms:** Newsletter uses backend API (`api/subscribe.php`).
