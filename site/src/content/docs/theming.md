---
title: Theming & CSS Tokens
description: Customize colors, borders, border radii, and typography through DocsConfig.theme or CSS custom properties.
section: Customization
order: 4
---

`@blaisewf/astro-docs` ships a self-contained stylesheet (`@blaisewf/astro-docs/styles.css`) scoped with `--ad-*` CSS custom properties. You can override tokens either in TypeScript via `DocsConfig.theme` or in your own CSS.

## Token reference

| `DocsConfig.theme` key | CSS variable | Default | Role |
| --- | --- | --- | --- |
| `bg` | `--ad-bg` | `#08080a` | Page canvas background |
| `surface` | `--ad-surface` | `#0e0e12` | Cards, inputs, table cells |
| `surfaceElevated` | `--ad-surface-elevated` | `#141419` | Hover surfaces, badges, table headers |
| `border` | `--ad-border` | `#1b1b21` | Structural 1px hairlines |
| `borderStrong` | `--ad-border-strong` | `#2a2a35` | Control borders, code blocks, dialogs |
| `text` | `--ad-text` | `#fafafa` | Headings, active nav, primary ink |
| `textMuted` | `--ad-text-muted` | `#9b9ba6` | Secondary copy and descriptions |
| `textSubtle` | `--ad-text-subtle` | `#71717a` | Kickers, section headers, captions |
| `accent` | `--ad-accent` | `#ffffff` | Primary CTA background & focus ring |
| `accentText` | `--ad-accent-text` | `#09090b` | Primary CTA ink |
| `calloutAccent` | `--ad-callout` | `#fbbf24` | Default blockquote border accent |
| `radius` | `--ad-radius` | `8px` | Consistent corner radius on all surfaces |
| `fontSans` | `--ad-font-sans` | `Inter, system-ui, sans-serif` | UI & prose font stack |
| `fontMono` | `--ad-font-mono` | `JetBrains Mono, ui-monospace` | Code, tables, kickers, badges |

## Example: Emerald hardware accent

```ts
export const docsConfig = createDocsConfig({
  siteName: "Telemetry Kit",
  navigation: [...],
  theme: {
    bg: "#060807",
    surface: "#0b100e",
    accent: "#34d399",
    accentText: "#04120c",
    calloutAccent: "#34d399",
    radius: "10px",
  },
});
```

## Self-hosting fonts

Set `loadDefaultFonts: false` in `docsConfig` if your project bundles fonts locally (for example via `@fontsource/inter` or `/fonts/*.woff2`) and pass your font family names via `theme.fontSans` / `theme.fontMono` or `<slot name="head" />`.
