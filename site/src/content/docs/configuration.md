---
title: Configuration (DocsConfig)
description: Complete TypeScript reference for DocsConfig — branding, base paths, header links, sidebar groups, ToC callouts, and GitHub edit URLs.
section: Customization
order: 3
---

All layout chrome, navigation, search paths, and optional theme tokens are configured via `createDocsConfig(config)` imported from `@blaisewf/astro-docs`.

## Top-level options

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `siteName` | `string` | **required** | Project name shown in the header and `<title>` tag. |
| `badge` | `string` | `"Docs"` | Monospace badge next to `siteName` linking to docs home. |
| `basePath` | `string` | `"/docs"` | URL prefix where docs are mounted. Use `"/"` for a dedicated docs domain. |
| `homeHref` | `string` | `"/"` | Brand logo click destination. |
| `logo` | `{ src, alt?, width?, height? }` | `undefined` | Optional brand mark image shown before `siteName`. |
| `favicon` | `string` | `logo.src` | Custom favicon URL. |
| `navigation` | `DocGroup[]` | **required** | Ordered sidebar sections. Also drives Previous / Next pagination. |
| `headerLinks` | `DocHeaderLink[]` | `[]` | Top-right links and optional primary CTA button. |
| `searchEndpoint` | `string` | `${basePath}/search.json` | JSON endpoint fetched lazily by the `Ctrl K` search modal. |
| `searchPlaceholder` | `string` | `"Search guides & API reference…"` | Placeholder text inside the search input. |
| `editUrlBase` | `string` | `undefined` | Base URL for "Edit this page on GitHub" links in the article footer. |
| `footerNote` | `string` | `undefined` | Small monospace note aligned right in the article footer. |
| `tocCallout` | `{ title, body, href?, linkLabel? }` | `undefined` | Optional info card rendered below the right-hand ToC. |
| `loadDefaultFonts` | `boolean` | `true` | Loads Inter & JetBrains Mono from Google Fonts. Set `false` if self-hosting fonts. |
| `theme` | `DocsThemeTokens` | `undefined` | Inline CSS custom property overrides on `<html>`. |

## Navigation groups & badges

Each `DocGroup` contains a `title` and an array of `items` (`{ label, href, badge? }`). The flattened order of `navigation` automatically generates Previous / Next pagination cards at the bottom of every page:

```ts
navigation: [
  {
    title: "Reference",
    items: [
      { label: "CLI Commands", href: "/docs/cli/", badge: "NEW" },
      { label: "REST API", href: "/docs/api/", badge: "v2" },
    ],
  },
]
```

## Header links

```ts
headerLinks: [
  { label: "Home", href: "/", desktopOnly: true },
  { label: "GitHub", href: "https://github.com/org/repo", external: true, desktopOnly: true },
  { label: "Launch App", href: "https://app.example.com", primary: true },
]
```

Set `desktopOnly: true` on secondary links so the mobile top bar stays single-line without wrapping.
