---
title: Instant Offline Search
description: Configure zero-infrastructure Ctrl+K / ⌘K search powered by a static build-time JSON index.
section: Customization
order: 5
---

Every docs page includes a native `<dialog>` search modal bound to **`Ctrl K`** (Windows/Linux) and **`⌘ K`** (macOS/iOS). When opened, it lazily fetches a static JSON index generated at build time.

## Generating the search index

Add `src/pages/docs/search.json.ts`:

```ts
import { getCollection } from "astro:content";
import { createSearchEndpoint } from "@blaisewf/astro-docs/search";

export const GET = createSearchEndpoint(() => getCollection("docs"), {
  basePath: "/docs",
  maxBodyChars: 1600,
});
```

At build time, Astro emits a static `/docs/search.json` asset containing each page's `title`, `description`, `href`, `section`, extracted `h2`/`h3` headings, and cleaned plain-text body excerpt (code fences and Markdown punctuation stripped).

## Scoring behavior

Multi-word queries split on whitespace and score matches across four weighted fields:

- **Title match**: `+10` points per term
- **Heading (`h2` / `h3`) match**: `+5` points per term
- **Description match**: `+3` points per term
- **Body text match**: `+1` point per term

Results are sorted by descending score and capped at the top 8 pages.

## Customizing the search endpoint

If your docs live at the site root (`basePath: "/"`), place the endpoint at `src/pages/search.json.ts` — `DocsLayout` automatically defaults `searchEndpoint` to `/search.json`. You can also set `searchEndpoint` explicitly in `docsConfig` to point at any compatible `DocsSearchEntry[]` JSON URL.
