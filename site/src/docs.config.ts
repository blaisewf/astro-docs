import { createDocsConfig } from "@blaisewf/astro-docs";

export const docsConfig = createDocsConfig({
  siteName: "astro-docs",
  badge: "v0.1",
  basePath: "/docs",
  homeHref: "/",
  logo: { src: "/logo.svg", alt: "astro-docs", width: 24, height: 24 },
  searchPlaceholder: "Search guides, DocsConfig, theming, components…",
  editUrlBase: "https://github.com/blaisewf/astro-docs/edit/main/site/src/content/docs",
  footerNote: "MIT License · @blaisewf/astro-docs",
  headerLinks: [
    { label: "Home", href: "/", desktopOnly: true },
    { label: "GitHub", href: "https://github.com/blaisewf/astro-docs", external: true, desktopOnly: true },
    { label: "Install", href: "/docs/installation/", primary: true },
  ],
  navigation: [
    {
      title: "Getting Started",
      items: [
        { label: "Introduction", href: "/docs/" },
        { label: "Installation & Quick Start", href: "/docs/installation/" },
      ],
    },
    {
      title: "Customization",
      items: [
        { label: "Configuration (DocsConfig)", href: "/docs/configuration/" },
        { label: "Theming & CSS Tokens", href: "/docs/theming/" },
        { label: "Instant Offline Search", href: "/docs/search/" },
      ],
    },
    {
      title: "Authoring & Shipping",
      items: [
        { label: "Components", href: "/docs/components/", badge: "5" },
        { label: "Deployment", href: "/docs/deployment/" },
      ],
    },
  ],
  tocCallout: {
    title: "15.1 kB npm package",
    body: "Ships under 2 KB gzipped client JS with native <dialog> search, mobile drawer, and scroll-spy ToC.",
    href: "https://github.com/blaisewf/astro-docs",
    linkLabel: "Star on GitHub →",
  },
});
