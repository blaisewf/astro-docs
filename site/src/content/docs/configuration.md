---
title: Configuration (DocsConfig)
description: Complete TypeScript reference for DocsConfig — branding, base paths, dual JSON/Pagefind search, SEO/JSON-LD, readable Markdown/llms.txt, header links, and theming.
section: Customization
order: 3
---

All layout chrome, navigation, search providers, SEO metadata, readable Markdown links, and theme tokens are configured via `createDocsConfig(config)` imported from `@blaisewf/astro-docs`.

## Top-level options

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `siteName` | `string` | **required** | Project name shown in the header and `<title>` tag. |
| `badge` | `string` | `"Docs"` | Monospace badge next to `siteName` linking to docs home. Pass `""` to omit. |
| `lang` | `string` | `"en"` | Document `lang` attribute and JSON-LD `inLanguage`. |
| `basePath` | `string` | `"/docs"` | URL prefix where docs are mounted. Use `"/"` for a dedicated docs domain. |
| `homeHref` | `string` | `"/"` | Brand logo click destination. |
| `siteUrl` | `string` | `undefined` | Shorthand for `seo.siteUrl`. Enables canonical URLs, OpenGraph, and JSON-LD. |
| `logo` | `{ src, alt?, width?, height? }` | `undefined` | Optional brand mark image shown before `siteName`. |
| `favicon` | `string` | `logo.src` | Custom favicon URL. |
| `navigation` | `DocGroup[]` | **required** | Ordered sidebar sections. Internal links also drive Previous / Next pagination; external links render with an external icon and are skipped in pagination. |
| `sidebarFooterLinks` | `DocHeaderLink[]` | `[]` | Optional compact links pinned below the sidebar navigation. |
| `headerLinks` | `DocHeaderLink[]` | `[]` | Top-right links and optional primary CTA button (`icon?: "external" \| "download" \| "github"`). |
| `search` | `DocsSearchConfig` | `{ provider: "json" }` | Configure built-in `"json"` search or `"pagefind"`, placeholder, empty/no-result messages, or disable search. |
| `seo` | `DocsSeoConfig` | `undefined` | Canonical URL origin, OpenGraph image/alt, publisher metadata, sitemap path, and JSON-LD toggle. |
| `readableDocs` | `boolean \| DocsReadableConfig` | `false` | Emits `<link rel="alternate" type="text/markdown">`, `/llms.txt` discovery, **Copy Markdown** button, and footer Markdown link. |
| `editUrlBase` | `string` | `undefined` | Base URL for "Edit this page on GitHub" links in the article footer. |
| `defaultFileExtension` | `".md" \| ".mdx"` | `".md"` | Fallback extension for edit URLs when `entry.filePath` is absent. |
| `footerNote` | `string` | `undefined` | Small monospace note aligned right in the article footer. |
| `tocCallout` | `DocsTocCallout` | `undefined` | Optional info card rendered below the right-hand ToC. |
| `loadDefaultFonts` | `boolean` | `true` | Loads Inter & JetBrains Mono from Google Fonts. Set `false` when self-hosting fonts. |
| `theme` | `DocsThemeTokens` | `undefined` | Inline CSS custom property overrides on `<html>`. |

## Dual Search Providers

Choose zero-dependency static JSON search (default) or Pagefind:

```ts
// Built-in JSON search (pair with createSearchEndpoint)
search: {
  provider: "json",
  endpoint: "/docs/search.json",
  placeholder: "Search guides & CLI…",
}

// Or Pagefind (run `pagefind --site dist` after `astro build`)
search: {
  provider: "pagefind",
  placeholder: "What would you like to do?",
}
```

## Navigation groups, badges, & external links

```ts
navigation: [
  {
    title: "Reference",
    items: [
      { label: "CLI Commands", href: "/docs/cli/", badge: "NEW" },
      { label: "Ecosystem", href: "https://example.com", external: true },
    ],
  },
]
```

External links (`external: true` or `https://...`) automatically open in a new tab and are excluded from Previous / Next pagination.
