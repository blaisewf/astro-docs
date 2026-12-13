# @blaisewf/astro-docs

Zero-bloat, Fumadocs & Mintlify inspired documentation engine for **Astro 5+** Content Collections.

Live showcase & documentation: https://docs.pascalaznar.tech

## Features

- **Zero runtime dependencies** — pure Astro components, scoped CSS variables, and lightweight vanilla TypeScript.
- **3-column responsive shell** — sticky sidebar with active left indicator rail & scroll persistence, prose column with breadcrumbs & Previous/Next pagination, right-hand scroll-spy ToC, and a native `<dialog>` mobile drawer + `<noscript>` fallback.
- **Dual search backends (`Ctrl K` / `⌘ K`)** — built-in zero-dependency JSON search (`createSearchEndpoint`) OR Pagefind (`search: { provider: "pagefind" }`), complete with `↑`/`↓`/`↵` keyboard navigation.
- **16+ reusable MDX / Astro components** — `Callout` / `Aside`, `Card`, `CardGrid`, `Steps`, `Tabs` & `TabItem`, `Accordion` & `AccordionGroup`, `Command`, `FileTree`, `Path` & `PathList`, `Workflow`, `Comparison`, `Checklist`, and `SvgDiagram`.
- **SEO & LLM-ready by default** — canonical URLs, OpenGraph/Twitter tags, Schema.org `WebSite` + `TechArticle` + `BreadcrumbList` JSON-LD, `createSitemapEndpoint`, `createRobotsEndpoint`, one-click **Copy Markdown**, and optional `generateReadableDocs` (`index.md`, `/llms.txt`, `/llms-full.txt`).
- **Any mount path** — run as a dedicated docs domain (`basePath: "/"`) or embedded under `/docs` inside an existing marketing site.

## Quick Start

```bash
npm install @blaisewf/astro-docs
```

### 1. Define `src/docs.config.ts`

```ts
import { createDocsConfig } from "@blaisewf/astro-docs";

export const docsConfig = createDocsConfig({
  siteName: "Acme",
  badge: "Docs",
  basePath: "/docs",
  siteUrl: "https://docs.acme.dev",
  navigation: [
    {
      title: "Getting Started",
      items: [
        { label: "Introduction", href: "/docs/" },
        { label: "Installation", href: "/docs/installation/" },
      ],
    },
  ],
  headerLinks: [
    { label: "GitHub", href: "https://github.com/acme/repo", external: true, icon: "github", desktopOnly: true },
    { label: "Get Started", href: "/docs/installation/", primary: true },
  ],
});
```

### 2. Wire your routes

```astro
---
// src/pages/docs/[...slug].astro
import { getCollection, render } from "astro:content";
import DocsLayout from "@blaisewf/astro-docs/layout";
import { docsConfig } from "../../docs.config";

export async function getStaticPaths() {
  const entries = await getCollection("docs");
  return entries.map((entry) => ({
    params: { slug: entry.id === "index" ? undefined : entry.id },
    props: { entry },
  }));
}

const { entry } = Astro.props;
const { Content, headings } = await render(entry);
---

<DocsLayout config={docsConfig} entry={entry} headings={headings}>
  <Content />
</DocsLayout>
```

### 3. Add instant search (`src/pages/docs/search.json.ts`)

```ts
import { getCollection } from "astro:content";
import { createSearchEndpoint } from "@blaisewf/astro-docs/search";

export const GET = createSearchEndpoint(() => getCollection("docs"), {
  basePath: "/docs",
});
```

Or switch to Pagefind without changing your layout:

```ts
search: { provider: "pagefind" }
```

## Components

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

## Optional LLM / Readable Markdown Export

```js
// scripts/generate-readable-docs.mjs
import { fileURLToPath } from "node:url";
import { generateReadableDocs } from "@blaisewf/astro-docs/readable-docs";

const result = await generateReadableDocs({
  distDir: fileURLToPath(new URL("../dist/", import.meta.url)),
  siteTitle: "Acme Documentation",
  summary: "Guides and API reference for Acme.",
});
console.log(`Generated ${result.count} Markdown pages, llms.txt, and llms-full.txt.`);
```

## License

MIT
