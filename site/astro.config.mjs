import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

export default defineConfig({
  output: "static",
  site: process.env.PUBLIC_SITE_URL || "https://docs.pascalaznar.tech",
  integrations: [mdx()],
  markdown: {
    shikiConfig: {
      theme: "github-dark-default",
    },
  },
});
