export type {
  DocLink,
  DocGroup,
  DocHeaderLink,
  DocEntryData,
  DocEntryLike,
  DocsThemeTokens,
  DocsSeoConfig,
  DocsSearchConfig,
  DocsReadableConfig,
  DocsMathConfig,
  DocsUiStrings,
  DocsLocaleConfig,
  DocsI18nConfig,
  DocsAiProviderId,
  DocsAiCustomProvider,
  DocsAiConfig,
  DocsTocCallout,
  DocsConfig,
  DocsSearchEntry,
  FileTreeEntry,
  DiagramNode,
  DiagramEdge,
} from "./lib/types";

export {
  createDocsConfig,
  isExternalHref,
  normalizeBasePath,
  normalizePath,
  docHrefFromId,
  flattenNavigation,
  flattenInternalNavigation,
} from "./lib/types";

export {
  DEFAULT_UI_STRINGS,
  getUiStrings,
  getLocalePrefix,
  getLocaleConfig,
  stripLocaleFromPath,
  resolveLocaleHref,
  getAlternateLocaleLinks,
  filterEntriesByLocale,
} from "./lib/i18n";

export { buildSearchIndex, createSearchEndpoint } from "./lib/search";
export type { SearchIndexOptions } from "./lib/search";

export { createSitemapEndpoint, createRobotsEndpoint } from "./lib/endpoints";
export type { SitemapEndpointOptions, RobotsEndpointOptions } from "./lib/endpoints";

export { codeTheme } from "./lib/code-theme";
export { rehypeImageParagraphs } from "./lib/rehype-image-paragraphs";
