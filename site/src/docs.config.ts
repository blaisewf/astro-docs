import { createDocsConfig, type DocsConfig } from "@blaisewf/astro-docs";

const sharedTheme = {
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
};

const sharedI18n = {
  defaultLocale: "en",
  locales: [
    { code: "en", label: "English" },
    { code: "es", label: "Español" },
  ],
};

export const docsConfig = createDocsConfig({
  siteName: "astro-docs",
  badge: "v0.8",
  lang: "en",
  basePath: "/learn",
  homeHref: "/",
  siteUrl: "https://docs.pascalaznar.tech",
  math: true,
  i18n: sharedI18n,
  ai: {
    runtime: "browser",
    browserModel: "auto",
    position: "bottom-right",
    mode: "popover",
    suggestedQuestions: [
      "How do I scaffold a new docs site with pnpm or bun?",
      "How do I enable LaTeX math and numbered equations?",
      "How do I configure multi-language (i18n) docs?",
      "How do I connect OpenAI or Claude on the server with createAiHandler?",
    ],
  },
  logo: { src: "/logo.svg", alt: "astro-docs", width: 24, height: 24 },
  search: {
    provider: "json",
    endpoint: "/learn/search.json",
    placeholder: "Search guides, components, i18n, AI, tokens…",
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
  footerNote: "MIT License · @blaisewf/astro-docs v0.8",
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
        { label: "Multi-Language (i18n)", href: "/learn/i18n/", badge: "New" },
        { label: "AI Assistant", href: "/learn/ai-assistant/", badge: "New" },
        { label: "SEO, JSON-LD & llms.txt", href: "/learn/seo-and-llms/" },
        { label: "Deployment", href: "/learn/deployment/" },
      ],
    },
    {
      title: "Layout & Navigation",
      items: [
        { label: "Components Overview", href: "/learn/components/", badge: "26+" },
        { label: "Card & CardGrid", href: "/learn/components/cards/" },
        { label: "LinkCard", href: "/learn/components/link-card/" },
        { label: "Tabs & TabItem", href: "/learn/components/tabs/" },
        { label: "Accordion & Group", href: "/learn/components/accordion/" },
        { label: "Frame", href: "/learn/components/frame/" },
      ],
    },
    {
      title: "Content & Editorial",
      items: [
        { label: "Callout & Aside", href: "/learn/components/callout/" },
        { label: "Badge & Kbd", href: "/learn/components/badge-and-kbd/" },
        { label: "Steps", href: "/learn/components/steps/" },
        { label: "Workflow", href: "/learn/components/workflow/" },
        { label: "Comparison", href: "/learn/components/comparison/" },
        { label: "Checklist", href: "/learn/components/checklist/" },
        { label: "Update (Changelog)", href: "/learn/components/update/" },
      ],
    },
    {
      title: "Code, Files & Diagrams",
      items: [
        { label: "CodeGroup", href: "/learn/components/code-group/" },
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
        { label: "ApiEndpoint", href: "/learn/components/api-endpoint/" },
        { label: "ParamField & ResponseField", href: "/learn/components/param-field/" },
      ],
    },
  ],
  tocCallout: {
    title: "v0.8.0 · On-Device + Host AI",
    body: "Hardware-adaptive browser AI (WebGPU / WASM / Built-in), host createAiHandler(), i18n, LaTeX, and 1-command CLI.",
    href: "https://github.com/blaisewf/astro-docs",
    linkLabel: "Star on GitHub →",
    external: true,
  },
  theme: sharedTheme,
});

export const docsConfigEs = createDocsConfig({
  ...docsConfig,
  lang: "es",
  ai: {
    runtime: "browser",
    browserModel: "auto",
    position: "bottom-right",
    mode: "popover",
    welcomeMessage:
      "Ejecuta un modelo compacto directamente en tu navegador (100% privado, sin API key y cacheado localmente). Se adapta automáticamente a tu GPU y RAM.",
    suggestedQuestions: [
      "¿Cómo creo un proyecto nuevo con pnpm o bun?",
      "¿Cómo activo documentación multiidioma (i18n)?",
      "¿Cómo configuro la IA en el servidor con mi propia API key?",
    ],
  },
  search: {
    provider: "json",
    endpoint: "/learn/es/search.json",
    placeholder: "Buscar guías, i18n, IA, instalación…",
  },
  headerLinks: [
    { label: "Inicio", href: "/", desktopOnly: true },
    { label: "English", href: "/learn/", desktopOnly: true },
    {
      label: "GitHub",
      href: "https://github.com/blaisewf/astro-docs",
      external: true,
      icon: "github",
      desktopOnly: true,
    },
    { label: "Empezar", href: "/learn/es/installation/", primary: true },
  ],
  navigation: [
    {
      title: "Primeros pasos",
      items: [
        { label: "Introducción", href: "/learn/es/" },
        { label: "Instalación rápida", href: "/learn/es/installation/" },
      ],
    },
    {
      title: "Funciones avanzadas",
      items: [
        { label: "Multiidioma (i18n)", href: "/learn/es/i18n/", badge: "Nuevo" },
        { label: "Asistente IA", href: "/learn/es/ai-assistant/", badge: "Nuevo" },
      ],
    },
    {
      title: "Referencia (EN)",
      items: [
        { label: "Todos los componentes (26+)", href: "/learn/components/" },
        { label: "Matemáticas LaTeX", href: "/learn/components/math/" },
      ],
    },
  ],
  tocCallout: {
    title: "v0.8.0 · IA Local + i18n",
    body: "IA en el propio navegador (WebGPU/WASM) o con tu clave en servidor, multiidioma con hreflang y RTL.",
    href: "https://github.com/blaisewf/astro-docs",
    linkLabel: "Ver en GitHub →",
    external: true,
  },
});

export function getDocsConfigForLocale(locale: string): DocsConfig {
  return locale === "es" ? docsConfigEs : docsConfig;
}
