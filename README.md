# `@blaisewf/astro-docs`

A zero-bloat, dark-first custom documentation engine for **Astro 5+** built directly on Astro Content Collections and native browser primitives (`<dialog>`, `<details>`, `IntersectionObserver`).

## Features

- **3-column responsive layout**: Sticky grouped left sidebar, centered prose (`max-width: 46rem`), and sticky right-hand "On this page" table of contents with scroll-spy.
- **Mobile-first UX**: Sticky mobile utility bar with native `<dialog>` **Browse docs** drawer and collapsible **On this page** dropdown.
- **Instant offline `Ctrl K` / `⌘K` search**: One-line static JSON search endpoint (`createSearchEndpoint`) — zero Algolia keys, zero post-build CLI steps.
- **Language + Copy code block headers**: Automatically wraps Shiki code blocks with language labels and copy-to-clipboard buttons that never overlap code on phones.
- **Self-contained CSS**: Styled purely via `--ad-*` CSS custom properties — requires no Tailwind setup in your host app and plays cleanly alongside Tailwind v3/v4.
- **Reusable authoring components**: `Callout`, `Card`, `CardGrid`, and `Steps` exported from `@blaisewf/astro-docs/components`.

## Installation

```sh
npm install @blaisewf/astro-docs
```

## 5-minute setup

### 1. Define your content collection (`src/content.config.ts`)

```ts
import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

export const collections = {
  docs: defineCollection({
    loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/docs" }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      section: z.string().optional(),
      order: z.number().optional(),
    }),
  }),
};
```

### 2. Create `src/docs.config.ts`

```ts
import { createDocsConfig } from "@blaisewf/astro-docs";

export const docsConfig = createDocsConfig({
  siteName: "Controller Studio",
  badge: "Docs",
  basePath: "/docs",
  logo: { src: "/app-icon.svg", alt: "Controller Studio" },
  editUrlBase: "https://github.com/org/repo/edit/main/src/content/docs",
  headerLinks: [
    { label: "GitHub", href: "https://github.com/org/repo", external: true, desktopOnly: true },
    { label: "Launch App", href: "https://app.example.com", primary: true },
  ],
  navigation: [
    {
      title: "Getting Started",
      items: [
        { label: "Introduction", href: "/docs/" },
        { label: "Configuration", href: "/docs/configuration/" },
      ],
    },
  ],
});
```

### 3. Wire the routes

`src/pages/docs/index.astro`:

```astro
---
import { getEntry, render } from "astro:content";
import DocsLayout from "@blaisewf/astro-docs/layout";
import { docsConfig } from "../../docs.config";

const entry = await getEntry("docs", "index");
if (!entry) throw new Error("Missing src/content/docs/index.md");
const { Content, headings } = await render(entry);
---

<DocsLayout config={docsConfig} entry={entry} headings={headings}>
  <Content />
</DocsLayout>
```

`src/pages/docs/[...slug].astro`:

```astro
---
import { getCollection, render } from "astro:content";
import DocsLayout from "@blaisewf/astro-docs/layout";
import { docsConfig } from "../../docs.config";

export async function getStaticPaths() {
  const entries = await getCollection("docs");
  return entries
    .filter((entry) => entry.id !== "index")
    .map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

const { entry } = Astro.props;
const { Content, headings } = await render(entry);
---

<DocsLayout config={docsConfig} entry={entry} headings={headings}>
  <Content />
</DocsLayout>
```

`src/pages/docs/search.json.ts`:

```ts
import { getCollection } from "astro:content";
import { createSearchEndpoint } from "@blaisewf/astro-docs/search";

export const GET = createSearchEndpoint(() => getCollection("docs"), {
  basePath: "/docs",
});
```

## Components (MDX / Astro)

```astro
import { Callout, Card, CardGrid, Steps } from "@blaisewf/astro-docs/components";
```

## Development & Publishing

The repository includes a full Vercel-ready landing page + self-hosted documentation site under [`site/`](site/):

```sh
npm --prefix site install
npm run dev
npm run check
npm run build
npm run pack:check
```

To publish to npm:

```sh
npm publish --access public
```

## License

MIT
