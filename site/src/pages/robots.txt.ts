import { createRobotsEndpoint } from "@blaisewf/astro-docs/endpoints";

export const GET = createRobotsEndpoint({
  siteUrl: "https://docs.pascalaznar.tech",
  sitemapPath: "/sitemap.xml",
});
