import { createDocsConfig } from "@blaisewf/astro-docs";

export const docsConfig = createDocsConfig({
  siteName: "astro-docs",
  badge: "v0.4",
  basePath: "/learn",
  homeHref: "/",
  siteUrl: "https://docs.pascalaznar.tech",
  math: true,
  logo: { src: "/logo.svg", alt: "astro-docs", width: 24, height: 24 },
  search: {
    provider: "json",
    endpoint: "/learn/search.json",
    placeholder: "Search guides, components, DocsConfig, tokens…",
  },
  seo: {
    siteUrl: "https://docs.pascalaznar.tech",
    publisherName: "Pascal Aznar",
    publisherUrl: "https://pascalaznar.tech",
    sitemapPath: "/sitemap.xml",
    structuredData: true,
  },
  readableDocs: {
    llmsTxtPath: "/llms.txt",
    showFooterLink: true,
    footerLinkLabel: "Read as Markdown",
  },
  editUrlBase:
    "https://github.com/blaisewf/astro-docs/edit/main/site/src/content/docs",
  defaultFileExtension: ".mdx",
  footerNote: "MIT License · @blaisewf/astro-docs v0.4",
  headerLinks: [
    { label: "Home", href: "/", desktopOnly: true },
    { label: "Components", href: "/learn/components/", desktopOnly: true },
    {
      label: "GitHub",
      href: "https://github.com/blaisewf/astro-docs",
      external: true,
      icon: "github",
      desktopOnly: true,
    },
    { label: "Quick Start", href: "/learn/installation/", primary: true },
  ],
  sidebarFooterLinks: [
    {
      label: "npm package",
      href: "https://www.npmjs.com/package/@blaisewf/astro-docs",
      external: true,
    },
    {
      label: "llms.txt",
      href: "/llms.txt",
    },
  ],
  navigation: [
    {
      title: "Getting Started",
      items: [
        { label: "Introduction", href: "/learn/" },
        { label: "Installation & Quick Start", href: "/learn/installation/" },
        { label: "Project Structure", href: "/learn/project-structure/" },
      ],
    },
    {
      title: "Core Architecture",
      items: [
        { label: "Configuration (DocsConfig)", href: "/learn/configuration/" },
        { label: "Theming & CSS Tokens", href: "/learn/theming/" },
        { label: "Search (JSON & Pagefind)", href: "/learn/search/" },
        { label: "SEO, JSON-LD & llms.txt", href: "/learn/seo-and-llms/" },
        { label: "Deployment", href: "/learn/deployment/" },
      ],
    },
    {
      title: "Layout & Navigation",
      items: [
        { label: "Components Overview", href: "/learn/components/", badge: "25+" },
        { label: "Card & CardGrid", href: "/learn/components/cards/" },
        { label: "LinkCard", href: "/learn/components/link-card/", badge: "New" },
        { label: "Tabs & TabItem", href: "/learn/components/tabs/" },
        { label: "Accordion & Group", href: "/learn/components/accordion/" },
        { label: "Frame", href: "/learn/components/frame/", badge: "New" },
      ],
    },
    {
      title: "Content & Editorial",
      items: [
        { label: "Callout & Aside", href: "/learn/components/callout/" },
        { label: "Badge & Kbd", href: "/learn/components/badge-and-kbd/", badge: "New" },
        { label: "Steps", href: "/learn/components/steps/" },
        { label: "Workflow", href: "/learn/components/workflow/" },
        { label: "Comparison", href: "/learn/components/comparison/" },
        { label: "Checklist", href: "/learn/components/checklist/" },
        { label: "Update (Changelog)", href: "/learn/components/update/", badge: "New" },
      ],
    },
    {
      title: "Code, Files & Diagrams",
      items: [
        { label: "CodeGroup", href: "/learn/components/code-group/", badge: "New" },
        { label: "Command", href: "/learn/components/command/" },
        { label: "FileTree", href: "/learn/components/file-tree/" },
        { label: "Path & PathList", href: "/learn/components/path/" },
        { label: "SvgDiagram", href: "/learn/components/svg-diagram/" },
        { label: "LaTeX Math", href: "/learn/components/math/", badge: "New" },
      ],
    },
    {
      title: "API Reference",
      items: [
        { label: "ApiEndpoint", href: "/learn/components/api-endpoint/", badge: "New" },
        { label: "ParamField & ResponseField", href: "/learn/components/param-field/", badge: "New" },
      ],
    },
  ],
  tocCallout: {
    title: "v0.4.0 · Zero runtime deps",
    body: "26+ interactive MDX components, build-time LaTeX math, native <dialog> ⌘K search, Pagefind, and llms.txt export.",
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
