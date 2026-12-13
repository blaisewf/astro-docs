export interface DocLink {
  label: string;
  href: string;
  badge?: string;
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
}

export interface DocsThemeTokens {
  bg?: string;
  surface?: string;
  surfaceElevated?: string;
  border?: string;
  borderStrong?: string;
  text?: string;
  textMuted?: string;
  textSubtle?: string;
  accent?: string;
  accentText?: string;
  calloutAccent?: string;
  radius?: string;
  fontSans?: string;
  fontMono?: string;
}

export interface DocsConfig {
  /** Brand / project name shown in the top bar and page title. */
  siteName: string;
  /** Small pill next to siteName (default: "Docs"). */
  badge?: string;
  /** Base path where docs live (default: "/docs"). Use "/" for a dedicated docs site. */
  basePath?: string;
  /** Brand logo link destination (default: "/"). */
  homeHref?: string;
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
  /** Grouped sidebar navigation. Order also drives Previous / Next pagination. */
  navigation: DocGroup[];
  /** Endpoint returning DocsSearchEntry[] JSON (default: `${basePath}/search.json`). */
  searchEndpoint?: string;
  /** Placeholder inside the Ctrl+K / ⌘K search input. */
  searchPlaceholder?: string;
  /** Base URL for "Edit this page on GitHub" (e.g. "https://github.com/org/repo/edit/main/src/content/docs"). */
  editUrlBase?: string;
  /** Small monospace note in the article footer. */
  footerNote?: string;
  /** Optional info card below the right-hand "On this page" ToC. */
  tocCallout?: {
    title: string;
    body: string;
    href?: string;
    linkLabel?: string;
  };
  /** Load Google Fonts Inter + JetBrains Mono by default (set false if self-hosting fonts). */
  loadDefaultFonts?: boolean;
  /** Optional CSS variable overrides. */
  theme?: DocsThemeTokens;
}

export interface DocEntryData {
  title: string;
  description: string;
  section?: string;
  order?: number;
}

export interface DocEntryLike {
  id: string;
  body?: string;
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

export function createDocsConfig(config: DocsConfig): DocsConfig {
  return config;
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
