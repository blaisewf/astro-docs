---
title: Installation & Quick Start
description: Add @blaisewf/astro-docs to any new or existing Astro 5+ site in five minutes.
section: Getting Started
order: 2
---

`@blaisewf/astro-docs` requires **Astro 5.0+** and works with static exports (`output: "static"`), hybrid apps, or SSR adapters.

## 1. Install the package

```sh
npm install @blaisewf/astro-docs
```

Enable a dark Shiki theme in `astro.config.mjs`:

```js
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  markdown: {
    shikiConfig: {
      theme: "github-dark-default",
    },
  },
});
```

## 2. Register your `docs` content collection

Create `src/content.config.ts`:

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

## 3. Configure navigation & branding

Create `src/docs.config.ts`:

```ts
import { createDocsConfig } from "@blaisewf/astro-docs";

export const docsConfig = createDocsConfig({
  siteName: "My Project",
  badge: "Docs",
  basePath: "/docs",
  navigation: [
    {
      title: "Getting Started",
      items: [
        { label: "Introduction", href: "/docs/" },
        { label: "Installation", href: "/docs/installation/" },
      ],
    },
  ],
});
```

## 4. Add the Astro routes

Create three small files inside `src/pages/docs/`:

### `src/pages/docs/index.astro`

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

### `src/pages/docs/[...slug].astro`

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

### `src/pages/docs/search.json.ts`

```ts
import { getCollection } from "astro:content";
import { createSearchEndpoint } from "@blaisewf/astro-docs/search";

export const GET = createSearchEndpoint(() => getCollection("docs"), {
  basePath: "/docs",
});
```

## 5. Write your first page

Create `src/content/docs/index.md` and run `npm run dev`. Visit `/docs/` to see your documentation live!
