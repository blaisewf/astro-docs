---
title: Configuration & Theming
description: Customize navigation groups, header actions, GitHub edit links, and CSS variables via DocsConfig.
section: Getting Started
order: 2
---

All layout chrome, navigation, search, and styling overrides flow through a single typed `DocsConfig` object.

## Example `docs.config.ts`

```ts
import { createDocsConfig } from "@blaisewf/astro-docs";

export const docsConfig = createDocsConfig({
  siteName: "My Project",
  badge: "Docs",
  basePath: "/docs",
  navigation: [
    {
      title: "Guide",
      items: [
        { label: "Introduction", href: "/docs/" },
        { label: "Configuration", href: "/docs/configuration/" },
      ],
    },
  ],
  theme: {
    bg: "#08080a",
    accent: "#ffffff",
    radius: "8px",
  },
});
```

## Theme tokens

| Option | CSS variable | Default |
| --- | --- | --- |
| `theme.bg` | `--ad-bg` | `#08080a` |
| `theme.surface` | `--ad-surface` | `#0e0e12` |
| `theme.border` | `--ad-border` | `#1b1b21` |
| `theme.accent` | `--ad-accent` | `#ffffff` |
| `theme.radius` | `--ad-radius` | `8px` |

> **Tip**: Pass `loadDefaultFonts: false` if your host site already bundles Inter and JetBrains Mono locally.
