---
title: Deployment
description: Deploy your Astro docs site statically to Vercel, Cloudflare Pages, Netlify, or GitHub Pages.
section: Authoring & Shipping
order: 7
---

Because `@blaisewf/astro-docs` generates 100% static HTML, CSS, JS, and `search.json`, it deploys cleanly on every static host with zero server functions required.

## Vercel

If your docs live inside a monorepo subdirectory (such as `site/` or `apps/landing/`):

1. Import your Git repository in Vercel.
2. Set **Root Directory** to `site` (or your Astro app folder).
3. Vercel automatically detects **Astro** (`npm run build` → `dist`).

Optional `vercel.json`:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "astro",
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```

## Cloudflare Pages & Netlify

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Node version**: `22`

## Mounting at `/` (dedicated docs subdomain)

To run a dedicated `docs.example.com` site where documentation lives at `/` instead of `/docs/`:

1. Set `basePath: "/"` and `homeHref: "/"` in `docs.config.ts`.
2. Move your route files from `src/pages/docs/` to `src/pages/` (`index.astro`, `[...slug].astro`, `search.json.ts`).
3. Update `navigation` item `href` values to `/`, `/installation/`, etc.
