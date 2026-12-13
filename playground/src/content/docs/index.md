---
title: Introduction
description: Drop-in, zero-bloat dark-first documentation engine for Astro 5+ built on Content Collections and native browser primitives.
section: Getting Started
order: 1
---

`@blaisewf/astro-docs` gives any Astro 5 site a complete 3-column documentation experience without installing a heavy theme framework or Tailwind dependency.

## Highlights

- **Under 2 KB gzipped client JS**: Native `<dialog>` mobile drawer and `Ctrl K` / `⌘K` search modal, IntersectionObserver scroll-spy ToC, and copyable code headers.
- **Zero external search infrastructure**: Static build-time JSON index (`createSearchEndpoint`) works offline on Vercel, Cloudflare Pages, Netlify, or GitHub Pages.
- **Self-contained styling**: Pure CSS variables (`--ad-*`) with dark monochrome engineering defaults — works alongside Tailwind v4, Tailwind v3, or vanilla CSS.

## Quick install

```sh
npm install @blaisewf/astro-docs
```

Then configure your navigation in `src/docs.config.ts` and render your content collection with `@blaisewf/astro-docs/layout`.
