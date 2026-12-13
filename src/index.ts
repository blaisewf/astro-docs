export type {
  DocLink,
  DocGroup,
  DocHeaderLink,
  DocEntryData,
  DocEntryLike,
  DocsThemeTokens,
  DocsConfig,
  DocsSearchEntry,
} from "./lib/types";

export {
  createDocsConfig,
  normalizeBasePath,
  normalizePath,
  docHrefFromId,
  flattenNavigation,
} from "./lib/types";

export { buildSearchIndex, createSearchEndpoint } from "./lib/search";
