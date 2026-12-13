import { getCollection } from "astro:content";
import { createSearchEndpoint } from "@blaisewf/astro-docs/search";

export const GET = createSearchEndpoint(() => getCollection("docs"), {
  basePath: "/learn",
  locale: "en",
  locales: ["en", "es"],
  defaultLocale: "en",
});
