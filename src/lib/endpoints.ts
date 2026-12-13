import type { DocEntryLike } from "./types";
import { docHrefFromId } from "./types";

export interface SitemapEndpointOptions {
  /** Absolute site URL (e.g. "https://docs.example.com"). */
  siteUrl: string;
  /** Base path where docs live (default: "/"). */
  basePath?: string;
  /** Entry IDs to omit from sitemap.xml (default: ["404"]). */
  excludeIds?: string[];
  /** Extra relative or absolute URLs to include in the sitemap. */
  extraUrls?: string[];
}

export function createSitemapEndpoint(
  getEntries: () => Promise<DocEntryLike[]>,
  options: SitemapEndpointOptions,
) {
  const {
    siteUrl,
    basePath = "/",
    excludeIds = ["404"],
    extraUrls = [],
  } = options;
  const excluded = new Set(excludeIds);

  return async () => {
    const entries = await getEntries();
    const docUrls = entries
      .filter((entry) => !excluded.has(entry.id) && !entry.data.noindex)
      .map((entry) => new URL(docHrefFromId(entry.id, basePath), siteUrl).href);
    const extras = extraUrls.map((u) => new URL(u, siteUrl).href);
    const urls = Array.from(new Set([...docUrls, ...extras])).sort();

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls
      .map((url) => `<url><loc>${url.replaceAll("&", "&amp;")}</loc></url>`)
      .join("")}</urlset>`;

    return new Response(xml, {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  };
}

export interface RobotsEndpointOptions {
  /** Absolute site URL (e.g. "https://docs.example.com"). */
  siteUrl: string;
  /** Sitemap path (default: "/sitemap.xml"). */
  sitemapPath?: string;
  /** Additional disallow lines if desired. */
  disallow?: string[];
}

export function createRobotsEndpoint(options: RobotsEndpointOptions) {
  const { siteUrl, sitemapPath = "/sitemap.xml", disallow = [] } = options;
  const sitemapUrl = new URL(sitemapPath, siteUrl).href;

  return () => {
    const lines = ["User-agent: *", "Allow: /"];
    for (const path of disallow) {
      lines.push(`Disallow: ${path}`);
    }
    lines.push("", `Sitemap: ${sitemapUrl}`, "");
    return new Response(lines.join("\n"), {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  };
}
