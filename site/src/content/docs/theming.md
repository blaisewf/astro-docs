---
title: Theming & CSS Tokens
description: Customize colors, borders, border radii, and typography through DocsConfig.theme or CSS custom properties.
section: Customization
order: 4
---

`@blaisewf/astro-docs` ships a self-contained stylesheet (`@blaisewf/astro-docs/styles.css`) scoped with `--adocs-*` CSS custom properties. You can override tokens either in TypeScript via `DocsConfig.theme` or in your own CSS.

## Token reference

| `DocsConfig.theme` key | CSS variable | Default | Role |
| --- | --- | --- | --- |
| `bg` | `--adocs-bg` | `#08080a` | Page canvas background |
| `surface` | `--adocs-surface` | `#0e0e12` | Cards, inputs, table cells |
| `surfaceElevated` | `--adocs-surface-elevated` | `#141419` | Hover surfaces, badges, table headers |
| `border` | `--adocs-border` | `#1b1b21` | Structural 1px hairlines |
| `borderStrong` | `--adocs-border-strong` | `#2a2a35` | Control borders, code blocks, dialogs |
| `text` | `--adocs-text` | `#fafafa` | Headings, active nav, primary ink |
| `textMuted` | `--adocs-text-muted` | `#9b9ba6` | Secondary copy and descriptions |
| `textSubtle` | `--adocs-text-subtle` | `#71717a` | Kickers, section headers, captions |
| `accent` | `--adocs-accent` | `#ffffff` | Primary CTA background & focus ring |
| `accentText` | `--adocs-accent-text` | `#09090b` | Primary CTA ink |
| `calloutAccent` | `--adocs-callout` | `#fbbf24` | Default blockquote border accent |
| `radius` | `--adocs-radius` | `8px` | Consistent corner radius on all surfaces |
| `fontSans` | `--adocs-font-sans` | `Inter, system-ui, sans-serif` | UI & prose font stack |
| `fontMono` | `--adocs-font-mono` | `JetBrains Mono, ui-monospace` | Code, tables, kickers, badges |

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
