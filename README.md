# @blaisewf/astro-docs

Zero-dependency, editorial-grade documentation engine for **Astro 5+** Content Collections.

- Live showcase & interactive documentation: **https://docs.pascalaznar.tech/learn/**
- Package registry: **https://www.npmjs.com/package/@blaisewf/astro-docs**

## Features

- **Zero runtime dependencies** — pure `.astro` components, scoped `--adocs-*` CSS custom properties (ad-blocker safe), and tiny native Web Components (~3 KB gzipped).
- **3-column responsive shell** — sticky left navigation with active rail & scroll persistence, 760px prose column with breadcrumbs & Previous/Next pagination, sticky right-hand scroll-spy ToC, and a native `<dialog>` mobile drawer + `<noscript>` fallback.
- **Dual search backends (`Ctrl K` / `⌘ K`)** — built-in zero-dependency static JSON search (`createSearchEndpoint`) OR Pagefind (`search: { provider: "pagefind" }`) with full `↑` / `↓` / `↵` / `Esc` keyboard navigation.
- **Multi-language (`i18n`) & RTL** — header language switcher, 8 built-in UI translation packs (`en`, `es`, `ca`, `fr`, `de`, `pt`, `ja`, `zh`), automatic `hreflang` alternates, RTL layout mirroring, and per-locale search indices.
- **Dual-Mode AI Assistant (`⌘ I` / bottom-right widget)** — grounded automatically in your `/llms.txt` and `index.md` mirrors:
  - **On-Device Browser AI (`runtime: "browser"`)**: Auto-detects Chrome Built-in AI, WebGPU (FP16/FP32 via WebLLM), or CPU/WASM (via Transformers.js) and picks a tiny model matched to the visitor's hardware (`SmolLM2 135M/360M` or `Qwen2.5 0.5B/1.5B`) with zero servers and zero API keys.
  - **Host-Managed Server AI (`runtime: "server"`)**: 3-line `createAiHandler({ provider, model, apiKey })` (`@blaisewf/astro-docs/ai`) for Vercel, Cloudflare Pages, or Astro API routes with built-in system prompt and docs tools (`list_docs`, `search_docs`, `read_doc_page`) across **OpenAI, Anthropic, Google Gemini, OpenRouter, Groq, Ollama, and Custom**.
- **25+ interactive MDX & Astro components**:
  - **Layout & Navigation**: `Card`, `CardGrid`, `LinkCard`, `Tabs`, `TabItem`, `Accordion`, `AccordionGroup`, `Frame`, `DocsNavigation`
  - **Content & Editorial**: `Callout`, `Aside`, `Badge`, `Kbd`, `Steps`, `Workflow`, `Comparison`, `Checklist`, `Update`
  - **Code, Math & Diagrams**: `CodeGroup`, `Command`, `FileTree`, `Path`, `PathList`, `SvgDiagram`, `Math` (build-time KaTeX + `$...$`/`$$...$$` support + clean LaTeX in `llms.txt`)
  - **API Reference**: `ApiEndpoint`, `ParamField`, `ResponseField`
- **SEO & AI-agent ready** — canonical links, OpenGraph/Twitter tags, Schema.org `WebSite` + `TechArticle` + `BreadcrumbList` JSON-LD, `createSitemapEndpoint`, `createRobotsEndpoint`, one-click **Copy Markdown**, and `generateReadableDocs()` (`index.md`, `/llms.txt`, `/llms-full.txt`).
- **Any mount path** — run as a dedicated docs domain (`basePath: "/"`) or embedded under `/docs` or `/learn` inside an existing site.

## Quick Start (One Command)

Scaffold a complete, deploy-ready Astro 5 documentation portal (MDX, 26+ components, LaTeX math, `⌘K` search, `sitemap.xml`, `llms.txt`, and `vercel.json`) with your favorite package manager:

```bash
pnpm dlx @blaisewf/astro-docs my-docs
# or
bunx @blaisewf/astro-docs my-docs
# or
npx @blaisewf/astro-docs my-docs
```

Then start locally or ship straight to Vercel:

```bash
cd my-docs && pnpm dev
npx vercel --prod
```

### Adding to an existing Astro 5 project

```bash
pnpm add @blaisewf/astro-docs @astrojs/mdx
# or: bun add / npm install
```

### 1. Define `src/docs.config.ts`

```ts
import { createDocsConfig } from "@blaisewf/astro-docs";

export const docsConfig = createDocsConfig({
  siteName: "Acme",
  badge: "Docs",
  basePath: "/docs",
  siteUrl: "https://docs.acme.dev",
  search: { provider: "json", endpoint: "/docs/search.json" },
  readableDocs: true,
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
  return entries
    .filter((entry) => entry.id !== "index")
    .map((entry) => ({
      params: { slug: entry.id.replace(/\/index$/, "") },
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
  ApiEndpoint,
  Aside,
  Badge,
  Callout,
  Card,
  CardGrid,
  Checklist,
  CodeGroup,
  Command,
  Comparison,
  FileTree,
  Frame,
  Kbd,
  LinkCard,
  Math,
  ParamField,
  Path,
  PathList,
  ResponseField,
  Steps,
  SvgDiagram,
  TabItem,
  Tabs,
  Update,
  Workflow,
} from "@blaisewf/astro-docs/components";
```

Explore live interactive demos and prop tables for every component at **https://docs.pascalaznar.tech/learn/components/**.

## Optional LLM / Readable Markdown Export

```js
// scripts/generate-readable-docs.mjs
import { fileURLToPath } from "node:url";
import { generateReadableDocs } from "@blaisewf/astro-docs/readable-docs";

const result = await generateReadableDocs({
  distDir: fileURLToPath(new URL("../dist/", import.meta.url)),
  siteTitle: "Acme Documentation",
  summary: "Guides and API reference for Acme.",
  basePath: "/docs",
});
console.log(`Generated ${result.count} Markdown pages, llms.txt, and llms-full.txt.`);
```

## License

MIT
