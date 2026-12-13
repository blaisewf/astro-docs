import { fileURLToPath } from "node:url";
import { generateReadableDocs } from "@blaisewf/astro-docs/readable-docs";

const distDir = fileURLToPath(new URL("../dist", import.meta.url));

const result = await generateReadableDocs({
  distDir,
  siteTitle: "@blaisewf/astro-docs",
  summary:
    "Zero-dependency Astro 5 documentation engine with 25+ interactive MDX components, native <dialog> ⌘K search, Pagefind support, Schema.org SEO, and llms.txt export.",
  notes:
    "All guides live under /learn/. Append index.md to any documentation URL for clean plain-text Markdown, or fetch /llms-full.txt for the full corpus.",
  basePath: "/learn",
});

console.log(
  `[astro-docs] Generated ${result.count} Markdown mirrors, ${result.llmsPath}, and ${result.llmsFullPath}`,
);
