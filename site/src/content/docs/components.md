---
title: Components
description: Use Callout, Card, CardGrid, Steps, and DocsNavigation in MDX or Astro documentation pages.
section: Authoring & Shipping
order: 6
---

In addition to standard GitHub-Flavored Markdown (tables, blockquotes, task lists, Shiki code blocks), `@blaisewf/astro-docs/components` exports five lightweight Astro components styled with the same `--ad-*` theme tokens.

## Importing components in `.mdx`

```mdx
import { Callout, Card, CardGrid, Steps } from "@blaisewf/astro-docs/components";
```

Or import individual components directly:

```ts
import Callout from "@blaisewf/astro-docs/components/Callout.astro";
import Card from "@blaisewf/astro-docs/components/Card.astro";
import CardGrid from "@blaisewf/astro-docs/components/CardGrid.astro";
import Steps from "@blaisewf/astro-docs/components/Steps.astro";
```

## `Callout`

Highlights notes, tips, warnings, or critical safety cautions with a color-coded left accent border.

- **Props**: `variant?: "info" | "tip" | "warning" | "danger"` (default `"info"`), `title?: string`

```mdx
<Callout variant="warning" title="Hardware safety">
  Disconnect motor loads before running automated bench scripts.
</Callout>
```

## `Card` & `CardGrid`

Renders a responsive 1-to-2 column grid of static or clickable cards.

- **`Card` props**: `title: string`, `href?: string`

```mdx
<CardGrid>
  <Card title="Installation" href="/docs/installation/">
    Wire @blaisewf/astro-docs into your Astro 5 project in five minutes.
  </Card>
  <Card title="Theming" href="/docs/theming/">
    Customize every surface, border, and font through CSS variables.
  </Card>
</CardGrid>
```

## `Steps`

Wraps a Markdown ordered list (`1.`, `2.`, `3.`) with a vertical drafting timeline and numbered circular badges:

```mdx
<Steps>
1. Install `@blaisewf/astro-docs` with npm, pnpm, or bun.
2. Add your `src/docs.config.ts` navigation tree.
3. Deploy the static `dist/` output anywhere.
</Steps>
```
