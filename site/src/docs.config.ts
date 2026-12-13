import { createDocsConfig } from "@blaisewf/astro-docs";

export const docsConfig = createDocsConfig({
  siteName: "astro-docs",
  badge: "v0.2",
  basePath: "/learn",
  homeHref: "/",
  siteUrl: "https://docs.pascalaznar.tech",
  logo: { src: "/logo.svg", alt: "astro-docs", width: 24, height: 24 },
  search: {
    provider: "json",
    endpoint: "/learn/search.json",
    placeholder: "Search guides, DocsConfig, theming, components…",
  },
  editUrlBase:
    "https://github.com/blaisewf/astro-docs/edit/main/site/src/content/docs",
  footerNote: "MIT License · @blaisewf/astro-docs",
  headerLinks: [
    { label: "Home", href: "/", desktopOnly: true },
    {
      label: "GitHub",
      href: "https://github.com/blaisewf/astro-docs",
      external: true,
      icon: "github",
      desktopOnly: true,
    },
    { label: "Install", href: "/learn/installation/", primary: true },
  ],
  navigation: [
    {
      title: "Getting Started",
      items: [
        { label: "Introduction", href: "/learn/" },
        { label: "Installation & Quick Start", href: "/learn/installation/" },
      ],
    },
    {
      title: "Customization",
      items: [
        { label: "Configuration (DocsConfig)", href: "/learn/configuration/" },
        { label: "Theming & CSS Tokens", href: "/learn/theming/" },
        { label: "Instant Offline Search", href: "/learn/search/" },
      ],
    },
    {
      title: "Authoring & Shipping",
      items: [
        { label: "Components", href: "/learn/components/", badge: "16+" },
        { label: "Deployment", href: "/learn/deployment/" },
      ],
    },
  ],
  tocCallout: {
    title: "Zero runtime dependencies",
    body: "3.07 KB gzipped client JS with native <dialog> search, 16+ MDX primitives, and llms.txt export.",
    href: "https://github.com/blaisewf/astro-docs",
    linkLabel: "Star on GitHub →",
    external: true,
  },
  theme: {
    bg: "#0d0c0b",
    surface: "#141311",
    surfaceElevated: "#1c1a17",
    border: "rgba(244, 241, 234, 0.09)",
    borderStrong: "rgba(244, 241, 234, 0.16)",
    text: "#f4f1ea",
    textBody: "#d6d0c4",
    textMuted: "#9a9387",
    textSubtle: "#6e685f",
    accent: "#ff5a1f",
    accentSoft: "rgba(255, 90, 31, 0.12)",
    accentText: "#fffaf5",
    radius: "8px",
  },
});
