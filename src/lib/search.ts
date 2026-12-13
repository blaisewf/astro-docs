import type { DocEntryLike, DocsSearchEntry } from "./types";
import { docHrefFromId } from "./types";
import { filterEntriesByLocale } from "./i18n";

export interface SearchIndexOptions {
  basePath?: string;
  maxBodyChars?: number;
  excludeIds?: string[];
  /** Optional locale code to filter entries for multi-language search indices. */
  locale?: string;
  /** All configured locale codes (used with `locale` to separate default locale entries). */
  locales?: string[];
  /** Default locale code (default: "en"). */
  defaultLocale?: string;
}

export function buildSearchIndex(
  entries: DocEntryLike[],
  options: SearchIndexOptions = {},
): DocsSearchEntry[] {
  const {
    basePath = "/docs",
    maxBodyChars = 1600,
    excludeIds = ["404"],
    locale,
    locales,
    defaultLocale = "en",
  } = options;
  const excluded = new Set(excludeIds);
  const scoped =
    locale && locales?.length
      ? filterEntriesByLocale(entries, locale, locales, defaultLocale)
      : entries;

  return [...scoped]
    .filter((entry) => !excluded.has(entry.id) && !entry.data.noindex)
    .sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999))
    .map((entry) => {
      const raw = entry.body ?? "";
      const headings = Array.from(raw.matchAll(/^#{2,3}\s+(.+)$/gm)).map((m) =>
        m[1].trim(),
      );
      const body = raw
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/^import\s[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, " ")
        .replace(/^import\s+.*$/gm, " ")
        .replace(/^export\s+(?:const|let|var|default)\s+.*$/gm, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/[#>*`|_\-\[\](){}]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxBodyChars);

      return {
        title: entry.data.title,
        description: entry.data.description,
        href: docHrefFromId(entry.id, basePath),
        section: entry.data.section ?? "Documentation",
        headings,
        body,
      };
    });
}

/**
 * Helper for Astro static API routes (`src/pages/docs/search.json.ts`):
 *
 * ```ts
 * import { getCollection } from "astro:content";
 * import { createSearchEndpoint } from "@blaisewf/astro-docs/search";
 * export const GET = createSearchEndpoint(() => getCollection("docs"), { basePath: "/docs" });
 * ```
 */
export function createSearchEndpoint(
  getEntries: () => Promise<DocEntryLike[]>,
  options: SearchIndexOptions = {},
) {
  return async () => {
    const entries = await getEntries();
    const payload = buildSearchIndex(entries, options);
    return new Response(JSON.stringify(payload), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
    });
  };
}
