export interface DocLink {
  label: string;
  href: string;
  badge?: string;
  /** Force external link treatment (auto-detected for http(s):// hrefs). */
  external?: boolean;
}

export interface DocGroup {
  title: string;
  items: DocLink[];
}

export interface DocHeaderLink {
  label: string;
  href: string;
  external?: boolean;
  /** Render as the high-contrast primary action button on the right. */
  primary?: boolean;
  /** Hide on small mobile viewports to keep the topbar single-line. */
  desktopOnly?: boolean;
  /** Optional inline icon rendered beside the label. */
  icon?: "external" | "download" | "github";
}

export interface DocsThemeTokens {
  bg?: string;
  surface?: string;
  surfaceElevated?: string;
  border?: string;
  borderStrong?: string;
  text?: string;
  textBody?: string;
  textMuted?: string;
  textSubtle?: string;
  accent?: string;
  accentSoft?: string;
  accentText?: string;
  calloutAccent?: string;
  radius?: string;
  fontSans?: string;
  fontMono?: string;
  headerHeight?: string;
}

export interface DocsSeoConfig {
  /** Absolute origin for canonical URLs, OpenGraph, and JSON-LD (e.g. "https://docs.example.com"). */
  siteUrl?: string;
  /** OpenGraph social preview image path or absolute URL (e.g. "/opengraph-image.png"). */
  ogImage?: string;
  /** Alt text for og:image. */
  ogImageAlt?: string;
  /** Publisher organization name for JSON-LD TechArticle. */
  publisherName?: string;
  /** Publisher organization URL for JSON-LD TechArticle. */
  publisherUrl?: string;
  /** Sitemap path (e.g. "/sitemap.xml"). */
  sitemapPath?: string;
  /** Emit Schema.org WebSite, TechArticle, and BreadcrumbList JSON-LD (default: true when siteUrl is set). */
  structuredData?: boolean;
}

export interface DocsSearchConfig {
  /** Enable/disable the search dialog and trigger (default: true). */
  enabled?: boolean;
  /** Search backend: built-in zero-dep "json" index (default) or "pagefind". */
  provider?: "json" | "pagefind";
  /** JSON index URL or Pagefind module URL (defaults: `${basePath}/search.json` or `/pagefind/pagefind.js`). */
  endpoint?: string;
  /** Placeholder inside the search input. */
  placeholder?: string;
  /** Helper text shown before a query is typed. */
  emptyStatus?: string;
  /** Message shown when a query returns zero matches. */
  noResultsText?: string;
}

export interface DocsReadableConfig {
  /** Path to llms.txt (default: "/llms.txt"). */
  llmsTxtPath?: string;
  /** Filename suffix appended to page paths for raw Markdown mirrors (default: "index.md"). */
  markdownSuffix?: string;
  /** Show a "Read as Markdown" link in the article footer (default: true). */
  showFooterLink?: boolean;
  /** Label for the article footer Markdown link (default: "Read as Markdown"). */
  footerLinkLabel?: string;
}

export interface DocsUiStrings {
  skipToContent: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchEmpty: string;
  searchNoResults: string;
  browseDocs: string;
  navigationTitle: string;
  onThisPage: string;
  previous: string;
  next: string;
  copyMarkdown: string;
  copiedMarkdown: string;
  readAsMarkdown: string;
  editOnGithub: string;
  languageLabel: string;
  askAi: string;
  aiTitle: string;
  aiPlaceholder: string;
  aiSettings: string;
  aiPrivacyNote: string;
}

export interface DocsLocaleConfig {
  /** BCP-47 locale code (e.g. "en", "es", "fr", "de", "ja", "zh"). */
  code: string;
  /** Native display label shown in the language switcher (e.g. "English", "Español"). */
  label: string;
  /** Writing direction (default: "ltr"; use "rtl" for Arabic/Hebrew/Persian). */
  dir?: "ltr" | "rtl";
  /** Optional route prefix relative to basePath (defaults to "" for defaultLocale or "/<code>"). */
  pathPrefix?: string;
  /** Optional per-locale UI string overrides. */
  ui?: Partial<DocsUiStrings>;
}

export interface DocsI18nConfig {
  /** Default locale code (e.g. "en"). */
  defaultLocale: string;
  /** Supported locales rendered in the header language switcher. */
  locales: DocsLocaleConfig[];
  /** Whether defaultLocale uses a URL prefix like `/docs/en/` (default: false). */
  prefixDefaultLocale?: boolean;
}

export type DocsAiProviderId =
  | "openai"
  | "anthropic"
  | "gemini"
  | "openrouter"
  | "groq"
  | "ollama"
  | "custom";

export interface DocsAiCustomProvider {
  id: string;
  label: string;
  endpoint: string;
  defaultModel: string;
  models?: string[];
  requiresKey?: boolean;
  keyPlaceholder?: string;
  docsUrl?: string;
}

export interface DocsAiConfig {
  /** Enable the Ask AI widget & ⌘I shortcut (default: true when ai object is set). */
  enabled?: boolean;
  /** Launcher placement: "bottom-right" floating button (default), "header", or "both". */
  position?: "bottom-right" | "header" | "both";
  /** Panel layout: floating bottom-right "popover" (default for bottom-right) or full-height "drawer". */
  mode?: "popover" | "drawer";
  /** Default provider selected on first open (default: "openai"). */
  defaultProvider?: DocsAiProviderId | (string & {});
  /** Restrict or reorder selectable built-in providers (default: all 7 built-in providers). */
  providers?: DocsAiProviderId[];
  /** Register additional OpenAI-compatible providers (e.g. DeepSeek, Mistral, internal gateway). */
  customProviders?: DocsAiCustomProvider[];
  /** Optional default model override per provider (e.g. { openai: "gpt-4o-mini" }). */
  defaultModels?: Record<string, string>;
  /** Optional server-side proxy URL (OpenAI-compatible) so visitors don't need their own API key. */
  proxyUrl?: string;
  /** Optional custom system prompt appended to the built-in grounded documentation prompt. */
  systemPrompt?: string;
  /** Suggested starter questions displayed when the conversation is empty. */
  suggestedQuestions?: string[];
  /** Optional search.json endpoint used for client-side multi-page grounding (defaults to docs search endpoint). */
  contextSearchEndpoint?: string;
  /** Label shown on the launcher button (defaults to localized ui.askAi). */
  buttonLabel?: string;
  /** Custom heading inside the AI panel (defaults to localized ui.aiTitle). */
  title?: string;
  /** Custom welcome message displayed before the first question. */
  welcomeMessage?: string;
  /** Custom composer input placeholder (defaults to localized ui.aiPlaceholder). */
  placeholder?: string;
  /** Custom privacy note shown inside Provider & Key settings. */
  privacyNote?: string;
  /** Optional CSS color override for the AI widget accent (defaults to theme --adocs-accent). */
  accent?: string;
  /** Display the ⌘I keyboard shortcut hint on the launcher & composer (default: true). */
  showShortcut?: boolean;
}

export interface DocsMathConfig {
  /** Enable KaTeX stylesheet loading for LaTeX math (default: true when object is set). */
  enabled?: boolean;
  /** Custom KaTeX CSS URL, or `false` if you import `katex/dist/katex.min.css` yourself. */
  stylesheet?: string | false;
  /** KaTeX CDN version when using the default stylesheet (default: "0.16.21"). */
  katexVersion?: string;
}

export interface DocsTocCallout {
  title: string;
  body?: string;
  href?: string;
  linkLabel?: string;
  external?: boolean;
}

export interface DocsConfig {
  /** Brand / project name shown in the top bar and page title. */
  siteName: string;
  /** Small pill next to siteName (default: "Docs"; set "" to omit). */
  badge?: string;
  /** HTML lang attribute (default: "en"). */
  lang?: string;
  /** HTML dir attribute (default: "ltr", or derived from active i18n locale). */
  dir?: "ltr" | "rtl";
  /** Multi-language configuration: language switcher, hreflang SEO tags, RTL support, and localized UI strings. */
  i18n?: DocsI18nConfig;
  /** Optional overrides for built-in UI chrome strings. */
  ui?: Partial<DocsUiStrings>;
  /** Built-in BYOK / multi-provider AI documentation assistant (OpenAI, Anthropic, Gemini, OpenRouter, Groq, Ollama, Custom). */
  ai?: boolean | DocsAiConfig;
  /** Base path where docs live (default: "/docs"). Use "/" for a dedicated docs site. */
  basePath?: string;
  /** Brand logo link destination (default: "/"). */
  homeHref?: string;
  /** Shorthand for seo.siteUrl. */
  siteUrl?: string;
  /** Optional SVG/PNG logo image rendered before siteName. */
  logo?: {
    src: string;
    alt?: string;
    width?: number;
    height?: number;
  };
  /** Favicon path (default: logo.src or "/favicon.svg"). */
  favicon?: string;
  /** Top-right navigation links / CTA buttons. */
  headerLinks?: DocHeaderLink[];
  /** Grouped sidebar navigation. Internal links also drive Previous / Next pagination. */
  navigation: DocGroup[];
  /** Optional compact links rendered at the bottom of the sidebar. */
  sidebarFooterLinks?: DocHeaderLink[];
  /** Search configuration (supports built-in JSON index or Pagefind). */
  search?: DocsSearchConfig;
  /** Legacy shorthand for search.endpoint. */
  searchEndpoint?: string;
  /** Legacy shorthand for search.placeholder. */
  searchPlaceholder?: string;
  /** SEO, canonical URL, OpenGraph, and JSON-LD settings. */
  seo?: DocsSeoConfig;
  /** Enable `<link rel="alternate" type="text/markdown">`, `/llms.txt`, and footer Markdown links. */
  readableDocs?: boolean | DocsReadableConfig;
  /** Base URL for "Edit this page on GitHub" (e.g. "https://github.com/org/repo/edit/main/src/content/docs"). */
  editUrlBase?: string;
  /** Default extension when entry.id has no extension and entry.filePath is absent (default: ".md"). */
  defaultFileExtension?: ".md" | ".mdx";
  /** Small monospace note in the article footer. */
  footerNote?: string;
  /** Optional info card below the right-hand "On this page" ToC. */
  tocCallout?: DocsTocCallout;
  /** Load Google Fonts Inter + JetBrains Mono by default (set false if self-hosting fonts). */
  loadDefaultFonts?: boolean;
  /** Enable KaTeX stylesheet loading and styling for LaTeX math ($...$, $$...$$, and <Math>). */
  math?: boolean | DocsMathConfig;
  /** Optional CSS variable overrides. */
  theme?: DocsThemeTokens;
}

export interface DocEntryData {
  title: string;
  description: string;
  section?: string;
  order?: number;
  /** Opt out of Pagefind indexing on a specific page (default: true). */
  pagefind?: boolean;
  /** Emit `<meta name="robots" content="noindex" />` and suppress SEO/readable links. */
  noindex?: boolean;
  /** Optional explicit BCP-47 locale for this entry (when using i18n). */
  locale?: string;
}

export interface DocEntryLike {
  id: string;
  body?: string;
  filePath?: string;
  data: DocEntryData;
}

export interface DocsSearchEntry {
  title: string;
  description: string;
  href: string;
  section: string;
  headings: string[];
  body: string;
}

export interface FileTreeEntry {
  name: string;
  children?: FileTreeEntry[];
  description?: string;
  highlighted?: boolean;
  open?: boolean;
}

export interface DiagramNode {
  id: string;
  label: string;
  detail?: string;
  layer?: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
}

export function createDocsConfig(config: DocsConfig): DocsConfig {
  return config;
}

export function isExternalHref(href: string): boolean {
  return /^(?:https?:)?\/\//i.test(href) || href.startsWith("mailto:");
}

export function normalizeBasePath(basePath = "/docs"): string {
  const trimmed = basePath.trim();
  if (!trimmed || trimmed === "/") return "";
  const withLead = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLead.endsWith("/") ? withLead.slice(0, -1) : withLead;
}

export function normalizePath(path: string): string {
  if (!path || path === "/") return "/";
  const withLead = path.startsWith("/") ? path : `/${path}`;
  return withLead.endsWith("/") ? withLead : `${withLead}/`;
}

export function docHrefFromId(id: string, basePath = "/docs"): string {
  const base = normalizeBasePath(basePath);
  const clean = id
    .replace(/\.(md|mdx)$/i, "")
    .replace(/\/index$/, "")
    .replace(/^index$/, "");
  if (!clean) return base ? `${base}/` : "/";
  return `${base}/${clean}/`;
}

export function flattenNavigation(groups: DocGroup[]): DocLink[] {
  return groups.flatMap((group) => group.items);
}

export function flattenInternalNavigation(groups: DocGroup[]): DocLink[] {
  return flattenNavigation(groups).filter(
    (item) => !item.external && !isExternalHref(item.href),
  );
}
