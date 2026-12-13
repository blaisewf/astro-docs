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

export { buildSearchIndex, createSearchEndpoint } from "./lib/search";
export type { SearchIndexOptions } from "./lib/search";

export { createSitemapEndpoint, createRobotsEndpoint } from "./lib/endpoints";
export type { SitemapEndpointOptions, RobotsEndpointOptions } from "./lib/endpoints";

export { codeTheme } from "./lib/code-theme";
export { rehypeImageParagraphs } from "./lib/rehype-image-paragraphs";
