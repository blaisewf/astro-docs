---
title: Introduction
description: Why @blaisewf/astro-docs exists, how it compares to heavy documentation frameworks, and what ships in its 15.1 kB tarball.
section: Getting Started
order: 1
---

`@blaisewf/astro-docs` is a dark-first, zero-bloat documentation engine for **Astro 5+**. Instead of locking your site into a large opinionated framework with custom virtual modules and build plugins, it gives you a clean layout, grouped sidebar, mobile drawer, static search endpoint, and prose styling built directly on Astro Content Collections and native browser APIs.

## Why use `@blaisewf/astro-docs`?

| Capability | `@blaisewf/astro-docs` | Heavy theme frameworks |
| --- | --- | --- |
| Packed package size | **15.1 kB** (15 files) | Multi-MB dependency trees |
| Client-side JS | **1.92 kB** gzipped | Large hydration / runtime bundles |
| Runtime dependencies | **0** (`astro` peer dep only) | Multiple remark/rehype/UI packages |
| Search setup | One-line static `/search.json` endpoint | External SaaS keys or post-build indexers |
| CSS dependencies | Self-contained `--ad-*` variables | Often coupled to Tailwind or complex layer overrides |
| Works inside a landing site | Mount at `/docs` or `/` seamlessly | Often requires separate Astro app |

## What's included

- **3-column responsive shell**: Sticky left grouped navigation (with scroll persistence), centered `46rem` reading column, and right-hand scroll-spy "On this page" table of contents.
- **Mobile-first bar**: Sticky mobile utility bar with native `<dialog>` **Browse docs** drawer and collapsible `<details>` **On this page** dropdown.
- **Instant `Ctrl K` / `⌘K` search**: Native `<dialog>` search modal scoring titles, headings, descriptions, and body text against a build-time JSON index.
- **Code block headers**: Automatically wraps Shiki `<pre>` blocks with a language label and clipboard **Copy** button that never overlaps code on small screens.
- **Authoring components**: `Callout`, `Card`, `CardGrid`, `Steps`, and `DocsNavigation`.
