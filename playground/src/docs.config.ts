import { createDocsConfig } from "@blaisewf/astro-docs";

export const docsConfig = createDocsConfig({
  siteName: "astro-docs",
  badge: "v0.1",
  basePath: "/docs",
  homeHref: "/docs/",
  searchPlaceholder: "Search guides, configuration, theming…",
  editUrlBase: "https://github.com/blaisewf/astro-docs/edit/main/playground/src/content/docs",
  footerNote: "MIT License · Built with @blaisewf/astro-docs",
  headerLinks: [
    { label: "GitHub", href: "https://github.com/blaisewf/astro-docs", external: true, desktopOnly: true },
    { label: "Quick Start", href: "/docs/configuration/", primary: true },
  ],
  navigation: [
    {
      title: "Getting Started",
      items: [
        { label: "Introduction", href: "/docs/" },
        { label: "Configuration & Theming", href: "/docs/configuration/" },
      ],
    },
  ],
  tocCallout: {
    title: "Zero Starlight bloat",
    body: "Ships under 2 KB gzipped client JS with native <dialog> search, mobile drawer, and scroll-spy ToC.",
    href: "https://github.com/blaisewf/astro-docs",
    linkLabel: "View source on GitHub →",
  },
});
