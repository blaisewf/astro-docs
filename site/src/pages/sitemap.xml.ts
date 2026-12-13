import { getCollection } from "astro:content";
import { createSitemapEndpoint } from "@blaisewf/astro-docs/endpoints";

export const GET = createSitemapEndpoint(() => getCollection("docs"), {
  siteUrl: "https://docs.pascalaznar.tech",
  basePath: "/learn",
  extraUrls: ["/"],
});
