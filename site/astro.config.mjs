import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  site: process.env.PUBLIC_SITE_URL || "https://docs.pascalaznar.tech",
  markdown: {
    shikiConfig: {
      theme: "github-dark-default",
    },
  },
});
