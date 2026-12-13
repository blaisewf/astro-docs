---
title: Components
description: Use Callout, Aside, Card, CardGrid, Steps, Tabs, Accordion, Command, FileTree, Path, Workflow, Comparison, Checklist, and SvgDiagram in MDX or Astro pages.
section: Authoring & Shipping
order: 6
---

In addition to standard GitHub-Flavored Markdown (tables, blockquotes, task lists, Shiki code blocks), `@blaisewf/astro-docs/components` exports 16+ lightweight, zero-dependency Astro components styled with `--adocs-*` theme tokens.

## Importing components in `.mdx`

```mdx
import {
  Accordion,
  AccordionGroup,
  Aside,
  Callout,
  Card,
  CardGrid,
  Checklist,
  Command,
  Comparison,
  FileTree,
  Path,
  PathList,
  Steps,
  SvgDiagram,
  Tabs,
  TabItem,
  Workflow,
} from "@blaisewf/astro-docs/components";
```

## `Callout` & `Aside`

Highlights notes, tips, warnings, or critical cautions with a color-coded left accent border. `Aside` is an alias accepting `type` or `variant`.

- **Props**: `variant` / `type?: "info" | "note" | "tip" | "caution" | "warning" | "danger"`, `title?: string`

```mdx
<Callout variant="warning" title="Hardware safety">
  Disconnect power before modifying wiring harnesses.
</Callout>
```

## `Card` & `CardGrid`

Renders a responsive 2- or 3-column grid of static or clickable cards.

- **`CardGrid` props**: `cols?: 2 | 3` (default `2`)
- **`Card` props**: `title: string`, `href?: string`, `icon?: "arrow-right" | "external-link" | "none"`

## `Tabs` & `TabItem`

Accessible WAI-ARIA tab strip with keyboard Arrow / Home / End navigation and deep-link `#hash` auto-reveal.

```mdx
<Tabs>
  <TabItem label="npm">Run `npm install @blaisewf/astro-docs`</TabItem>
  <TabItem label="pnpm">Run `pnpm add @blaisewf/astro-docs`</TabItem>
</Tabs>
```

## `Accordion` & `AccordionGroup`

Native `<details>` collapsible disclosures that work even without JavaScript.

```mdx
<AccordionGroup>
  <Accordion title="Does this work without React?">
    Yes. Every component compiles to pure HTML, CSS, and minimal native Web Components.
  </Accordion>
</AccordionGroup>
```

## `Command`

Syntax-highlighted copyable shell command card (`bash`, `sh`, `zsh`, `powershell`, `cmd`) with built-in accessible dark Shiki theme.

```mdx
<Command command="npx astro build" shell="bash" />
```

## `FileTree`, `Path`, & `PathList`

Interactive collapsible directory trees (with one-click text copy) and structured file/folder path callouts.

## `Steps`, `Workflow`, `Comparison`, `Checklist`, & `SvgDiagram`

- **`Steps`**: wraps an ordered Markdown list with a numbered vertical timeline.
- **`Workflow`**: horizontal numbered multi-step overview strip.
- **`Comparison`**: two-column option comparison cards with bullet points and CTA links.
- **`Checklist`**: interactive in-page progress checklist.
- **`SvgDiagram`**: responsive desktop + mobile layered DAG flow diagram with accessible text descriptions.
