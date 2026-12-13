#!/usr/bin/env node
import { mkdir, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const VERSION = "0.8.0";

const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  accent: "\x1b[38;5;202m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
};

function detectPackageManager() {
  const ua = process.env.npm_config_user_agent ?? "";
  if (ua.startsWith("pnpm/")) return "pnpm";
  if (ua.startsWith("bun/")) return "bun";
  if (ua.startsWith("yarn/")) return "yarn";
  if (process.versions?.bun) return "bun";
  return "npm";
}

function printHelp() {
  console.log(`
${c.bold}@blaisewf/astro-docs${c.reset} ${c.dim}v${VERSION}${c.reset} — One-command Astro 5 docs scaffolder

${c.bold}Usage:${c.reset}
  pnpm dlx @blaisewf/astro-docs [dir] [options]
  bunx @blaisewf/astro-docs [dir] [options]
  npx @blaisewf/astro-docs [dir] [options]
  pnpm create @blaisewf/astro-docs [dir] [options]

${c.bold}Options:${c.reset}
  --name <title>       Site name (default: directory name)
  --pm <pm>            Package manager: pnpm | bun | npm | yarn (auto-detected)
  --base <path>        Docs mount path: / or /docs (default: /)
  --search <provider>  Search backend: json | pagefind (default: json)
  --ai-browser         Include zero-key on-device browser AI (WebGPU / WASM auto-hardware)
  --ai                 Include host-managed server AI (requires --ai-provider & --ai-model)
  --ai-provider <id>   AI provider: openai | anthropic | gemini | openrouter | groq | ollama | custom
  --ai-model <model>   AI model ID (e.g. gpt-4o-mini, claude-sonnet-4-20250514, gemini-2.5-flash)
  --no-math            Disable built-in LaTeX/KaTeX math setup
  --no-llms            Disable llms.txt & index.md post-build generator
  --no-install         Skip running <pm> install
  --pkg-spec <spec>    Override @blaisewf/astro-docs version spec (for local testing)
  -y, --yes            Accept defaults without interactive prompts
  -v, --version        Print version
  -h, --help           Show this help
`);
}

function parseArgs(argv) {
  const opts = {
    dir: undefined,
    name: undefined,
    pm: undefined,
    base: "/",
    search: "json",
    math: true,
    ai: false,
    aiRuntime: "server",
    aiProvider: "openai",
    aiModel: "gpt-4o-mini",
    llms: true,
    install: true,
    yes: false,
    help: false,
    version: false,
    pkgSpec: `^${VERSION}`,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "create" || arg === "init") continue;
    if (arg === "-h" || arg === "--help") opts.help = true;
    else if (arg === "-v" || arg === "--version") opts.version = true;
    else if (arg === "-y" || arg === "--yes") opts.yes = true;
    else if (arg === "--no-math") opts.math = false;
    else if (arg === "--math") opts.math = true;
    else if (arg === "--no-ai") opts.ai = false;
    else if (arg === "--ai-browser") {
      opts.ai = true;
      opts.aiRuntime = "browser";
    } else if (arg === "--ai") {
      opts.ai = true;
      opts.aiRuntime = "server";
    }
    else if (arg === "--ai-provider" && argv[i + 1]) {
      opts.ai = true;
      opts.aiProvider = argv[++i];
    } else if (arg === "--ai-model" && argv[i + 1]) {
      opts.ai = true;
      opts.aiModel = argv[++i];
    }
    else if (arg === "--no-llms") opts.llms = false;
    else if (arg === "--llms") opts.llms = true;
    else if (arg === "--no-install") opts.install = false;
    else if (arg === "--name" && argv[i + 1]) opts.name = argv[++i];
    else if (arg === "--pm" && argv[i + 1]) opts.pm = argv[++i];
    else if (arg === "--base" && argv[i + 1]) opts.base = argv[++i];
    else if (arg === "--search" && argv[i + 1]) opts.search = argv[++i];
    else if (arg === "--pkg-spec" && argv[i + 1]) opts.pkgSpec = argv[++i];
    else if (!arg.startsWith("-") && !opts.dir) opts.dir = arg;
  }
  return opts;
}

function normalizeBase(raw) {
  const trimmed = (raw || "/").trim();
  if (!trimmed || trimmed === "/") return "/";
  const lead = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return lead.endsWith("/") ? lead.slice(0, -1) : lead;
}

function titleFromDir(dirName) {
  return dirName
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function runCmdForPm(pm, script) {
  if (pm === "pnpm") return `pnpm ${script}`;
  if (pm === "bun") return `bun run ${script}`;
  if (pm === "yarn") return `yarn ${script}`;
  return `npm run ${script}`;
}

async function promptInteractive(opts) {
  const rl = createInterface({ input, output });
  try {
    const defaultDir = opts.dir ?? "my-docs";
    const dirAns = (await rl.question(`${c.accent}?${c.reset} Project directory ${c.dim}(${defaultDir})${c.reset}: `)).trim();
    opts.dir = dirAns || defaultDir;

    const defaultName = opts.name ?? titleFromDir(basename(resolve(opts.dir)));
    const nameAns = (await rl.question(`${c.accent}?${c.reset} Site name ${c.dim}(${defaultName})${c.reset}: `)).trim();
    opts.name = nameAns || defaultName;

    const baseAns = (await rl.question(`${c.accent}?${c.reset} Base path ${c.dim}(/ or /docs, default /)${c.reset}: `)).trim();
    opts.base = normalizeBase(baseAns || "/");

    const searchAns = (await rl.question(`${c.accent}?${c.reset} Search provider ${c.dim}(json or pagefind, default json)${c.reset}: `)).trim().toLowerCase();
    opts.search = searchAns === "pagefind" ? "pagefind" : "json";

    const mathAns = (await rl.question(`${c.accent}?${c.reset} Include LaTeX / KaTeX math? ${c.dim}(Y/n)${c.reset}: `)).trim().toLowerCase();
    opts.math = mathAns !== "n" && mathAns !== "no";

    const llmsAns = (await rl.question(`${c.accent}?${c.reset} Include llms.txt & Copy Markdown export? ${c.dim}(Y/n)${c.reset}: `)).trim().toLowerCase();
    opts.llms = llmsAns !== "n" && llmsAns !== "no";
  } finally {
    rl.close();
  }
  return opts;
}

function buildFiles(cfg) {
  const base = normalizeBase(cfg.base);
  const isRoot = base === "/";
  const prefix = isRoot ? "" : base;
  const pageDir = isRoot ? "src/pages" : `src/pages${base}`;
  const relConfigImport = isRoot ? "../docs.config" : "../../docs.config";
  const searchEndpoint = cfg.search === "pagefind" ? "/pagefind/pagefind.js" : `${prefix}/search.json`;
  const pkgName = basename(cfg.targetDir)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "") || "astro-docs-site";

  const buildSteps = ["astro build"];
  if (cfg.search === "pagefind") buildSteps.push("pagefind --site dist");
  if (cfg.llms) buildSteps.push("node scripts/generate-readable.mjs");

  const deps = {
    "@astrojs/mdx": "^4.3.13",
    "@blaisewf/astro-docs": cfg.pkgSpec,
    astro: "^5.16.0",
  };
  if (cfg.math) {
    deps.katex = "^0.16.21";
    deps["rehype-katex"] = "^7.0.1";
    deps["remark-math"] = "^6.0.0";
  }

  const devDeps = {
    "@astrojs/check": "^0.9.6",
    typescript: "^5.9.3",
  };
  if (cfg.search === "pagefind") {
    devDeps.pagefind = "^1.3.0";
  }
  if (cfg.ai && cfg.aiRuntime !== "browser") {
    const envVarByProvider = {
      openai: "OPENAI_API_KEY",
      anthropic: "ANTHROPIC_API_KEY",
      gemini: "GEMINI_API_KEY",
      openrouter: "OPENROUTER_API_KEY",
      groq: "GROQ_API_KEY",
      ollama: "OLLAMA_API_KEY",
      custom: "AI_API_KEY",
    };
    const envKey = envVarByProvider[cfg.aiProvider] || "OPENAI_API_KEY";
    files["api/ai.ts"] = `import { createAiHandler } from "@blaisewf/astro-docs/ai";

// Built-in docs prompt + tools (list_docs, search_docs, read_doc_page) are included automatically.
// Set ${envKey} in your Vercel / hosting environment variables.
export const POST = createAiHandler({
  provider: ${JSON.stringify(cfg.aiProvider)},
  model: ${JSON.stringify(cfg.aiModel)},
  apiKey: process.env.${envKey},
  basePath: ${JSON.stringify(base)},
});
`;
  }

  if (cfg.llms) {
    devDeps["hast-util-from-html"] = "^2.0.3";
    devDeps["hast-util-to-mdast"] = "^10.1.1";
    devDeps["mdast-util-gfm-table"] = "^2.0.0";
    devDeps["mdast-util-to-markdown"] = "^2.1.2";
  }

  const files = {};

  files["package.json"] = JSON.stringify(
    {
      name: pkgName,
      private: true,
      type: "module",
      scripts: {
        dev: "astro dev",
        check: "astro check",
        build: buildSteps.join(" && "),
        preview: "astro preview",
      },
      dependencies: deps,
      devDependencies: devDeps,
      ...(cfg.pm === "bun" ? { trustedDependencies: ["esbuild", "sharp"] } : {}),
    },
    null,
    2,
  ) + "\n";

  files["tsconfig.json"] = JSON.stringify(
    {
      extends: "astro/tsconfigs/strict",
      include: [".astro/types.d.ts", "**/*"],
      exclude: ["dist"],
    },
    null,
    2,
  ) + "\n";

  files[".gitignore"] = `dist/\n.astro/\nnode_modules/\n.DS_Store\n`;

  if (cfg.pm === "pnpm") {
    files["pnpm-workspace.yaml"] = `allowBuilds:\n  esbuild: true\n  sharp: true\n`;
  }

  files["vercel.json"] = JSON.stringify(
    {
      $schema: "https://openapi.vercel.sh/vercel.json",
      framework: "astro",
      buildCommand: runCmdForPm(cfg.pm, "build"),
      outputDirectory: "dist",
    },
    null,
    2,
  ) + "\n";

  files["astro.config.mjs"] = cfg.math
    ? `import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

export default defineConfig({
  output: "static",
  site: process.env.PUBLIC_SITE_URL || "https://docs.example.com",
  integrations: [mdx()],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      theme: "github-dark-default",
    },
  },
});
`
    : `import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

export default defineConfig({
  output: "static",
  site: process.env.PUBLIC_SITE_URL || "https://docs.example.com",
  integrations: [mdx()],
  markdown: {
    shikiConfig: {
      theme: "github-dark-default",
    },
  },
});
`;

  files["public/logo.svg"] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">
  <rect width="32" height="32" rx="8" fill="#141311"/>
  <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7.25" stroke="#f4f1ea" stroke-opacity="0.16" stroke-width="1.5"/>
  <rect x="8" y="9" width="16" height="3" rx="1.5" fill="#ff5a1f"/>
  <rect x="8" y="15" width="11" height="2.5" rx="1.25" fill="#f4f1ea"/>
  <rect x="8" y="20" width="14" height="2.5" rx="1.25" fill="#9a9387"/>
</svg>
`;

  files["src/content.config.ts"] = `import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

export const collections = {
  docs: defineCollection({
    loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/docs" }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      section: z.string().optional(),
      order: z.number().optional(),
      pagefind: z.boolean().optional(),
      noindex: z.boolean().optional(),
    }),
  }),
};
`;

  files["src/docs.config.ts"] = `import { createDocsConfig } from "@blaisewf/astro-docs";

export const docsConfig = createDocsConfig({
  siteName: ${JSON.stringify(cfg.name)},
  badge: "Docs",
  basePath: ${JSON.stringify(base)},
  homeHref: ${JSON.stringify(isRoot ? "/" : "/")},
  siteUrl: import.meta.env.PUBLIC_SITE_URL || "https://docs.example.com",
  logo: { src: "/logo.svg", alt: ${JSON.stringify(cfg.name)}, width: 24, height: 24 },
  math: ${cfg.math ? "true" : "false"},
  ai: ${
    cfg.ai
      ? cfg.aiRuntime === "browser"
        ? `{
    runtime: "browser",
    browserModel: "auto",
    position: "bottom-right",
    mode: "popover",
    suggestedQuestions: [
      "How do I get started?",
      "Which components are available?",
    ],
  }`
        : `{
    endpoint: "/api/ai",
    position: "bottom-right",
    mode: "popover",
    suggestedQuestions: [
      "How do I get started?",
      "Which components are available?",
    ],
  }`
      : "false"
  },
  search: {
    provider: ${JSON.stringify(cfg.search)},
    endpoint: ${JSON.stringify(searchEndpoint)},
    placeholder: "Search guides, components, and API…",
  },
  seo: {
    siteUrl: import.meta.env.PUBLIC_SITE_URL || "https://docs.example.com",
    sitemapPath: "/sitemap.xml",
    structuredData: true,
  },
  readableDocs: ${cfg.llms ? "true" : "false"},
  defaultFileExtension: ".mdx",
  footerNote: "Built with @blaisewf/astro-docs",
  headerLinks: [
    { label: "Components", href: "${prefix}/components/", desktopOnly: true },
    { label: "Quickstart", href: "${prefix}/quickstart/", primary: true },
  ],
  navigation: [
    {
      title: "Getting Started",
      items: [
        { label: "Introduction", href: "${prefix}/" },
        { label: "Quickstart", href: "${prefix}/quickstart/" },
        { label: "Components & Math", href: "${prefix}/components/", badge: "Live" },
      ],
    },
  ],
  theme: {
    bg: "#0d0c0b",
    surface: "#141311",
    surfaceElevated: "#1c1a17",
    border: "rgba(244, 241, 234, 0.09)",
    borderStrong: "rgba(244, 241, 234, 0.16)",
    text: "#f4f1ea",
    textBody: "#d6d0c4",
    textMuted: "#9a9387",
    textSubtle: "#6e685f",
    accent: "#ff5a1f",
    accentSoft: "rgba(255, 90, 31, 0.12)",
    accentText: "#fffaf5",
    radius: "8px",
  },
});
`;

  files[`${pageDir}/index.astro`] = `---
import { getEntry, render } from "astro:content";
import DocsLayout from "@blaisewf/astro-docs/layout";
import { docsConfig } from "${relConfigImport}";

const entry = await getEntry("docs", "index");
if (!entry) throw new Error("Missing src/content/docs/index.mdx");
const { Content, headings } = await render(entry);
---

<DocsLayout config={docsConfig} entry={entry} headings={headings}>
  <Content />
</DocsLayout>
`;

  files[`${pageDir}/[...slug].astro`] = `---
import { getCollection, render } from "astro:content";
import DocsLayout from "@blaisewf/astro-docs/layout";
import { docsConfig } from "${relConfigImport}";

export async function getStaticPaths() {
  const entries = await getCollection("docs");
  return entries
    .filter((entry) => entry.id !== "index")
    .map((entry) => ({
      params: { slug: entry.id.replace(/\\/index$/, "") },
      props: { entry },
    }));
}

const { entry } = Astro.props;
const { Content, headings } = await render(entry);
---

<DocsLayout config={docsConfig} entry={entry} headings={headings}>
  <Content />
</DocsLayout>
`;

  if (!isRoot) {
    files["src/pages/index.astro"] = `---
return Astro.redirect("${prefix}/");
---
`;
  }

  if (cfg.search === "json") {
    files[`${pageDir}/search.json.ts`] = `import { getCollection } from "astro:content";
import { createSearchEndpoint } from "@blaisewf/astro-docs/search";

export const GET = createSearchEndpoint(() => getCollection("docs"), {
  basePath: ${JSON.stringify(base)},
});
`;
  }

  files["src/pages/sitemap.xml.ts"] = `import { getCollection } from "astro:content";
import { createSitemapEndpoint } from "@blaisewf/astro-docs/endpoints";

export const GET = createSitemapEndpoint(() => getCollection("docs"), {
  siteUrl: import.meta.env.PUBLIC_SITE_URL || "https://docs.example.com",
  basePath: ${JSON.stringify(base)},
});
`;

  files["src/pages/robots.txt.ts"] = `import { createRobotsEndpoint } from "@blaisewf/astro-docs/endpoints";

export const GET = createRobotsEndpoint({
  siteUrl: import.meta.env.PUBLIC_SITE_URL || "https://docs.example.com",
  sitemapPath: "/sitemap.xml",
});
`;

  if (cfg.ai && cfg.aiRuntime !== "browser") {
    const envVarByProvider = {
      openai: "OPENAI_API_KEY",
      anthropic: "ANTHROPIC_API_KEY",
      gemini: "GEMINI_API_KEY",
      openrouter: "OPENROUTER_API_KEY",
      groq: "GROQ_API_KEY",
      ollama: "OLLAMA_API_KEY",
      custom: "AI_API_KEY",
    };
    const envKey = envVarByProvider[cfg.aiProvider] || "OPENAI_API_KEY";
    files["api/ai.ts"] = `import { createAiHandler } from "@blaisewf/astro-docs/ai";

// Built-in docs prompt + tools (list_docs, search_docs, read_doc_page) are included automatically.
// Set ${envKey} in your Vercel / hosting environment variables.
export const POST = createAiHandler({
  provider: ${JSON.stringify(cfg.aiProvider)},
  model: ${JSON.stringify(cfg.aiModel)},
  apiKey: process.env.${envKey},
  basePath: ${JSON.stringify(base)},
});
`;
  }

  if (cfg.llms) {
    files["scripts/generate-readable.mjs"] = `import { fileURLToPath } from "node:url";
import { generateReadableDocs } from "@blaisewf/astro-docs/readable-docs";

const distDir = fileURLToPath(new URL("../dist", import.meta.url));
const result = await generateReadableDocs({
  distDir,
  siteTitle: ${JSON.stringify(`${cfg.name} Documentation`)},
  summary: "Documentation powered by @blaisewf/astro-docs.",
  basePath: ${JSON.stringify(base)},
});

console.log(\`Generated \${result.count} Markdown mirrors + llms.txt\`);
`;
  }

  files["src/content/docs/index.mdx"] = `---
title: Welcome to ${cfg.name}
description: Fast, static-first documentation powered by @blaisewf/astro-docs and Astro 5.
section: Getting Started
order: 1
---

import { Callout, Card, CardGrid, Kbd } from "@blaisewf/astro-docs/components";

Your documentation site is ready. Press <Kbd keys={["⌘", "K"]} /> (or <Kbd keys={["Ctrl", "K"]} />) anywhere to test instant offline search.

<CardGrid cols={2}>
  <Card title="Quickstart" href="${prefix}/quickstart/">
    Edit your navigation, customize theme colors, and deploy in one command.
  </Card>
  <Card title="Components & Math" href="${prefix}/components/">
    Explore CodeGroup, ApiEndpoint, ParamField, Tabs, Callouts${cfg.math ? ", and LaTeX Math" : ""}.
  </Card>
</CardGrid>

<Callout variant="tip" title="Customize in one file">
  Edit <code>src/docs.config.ts</code> to update your logo, sidebar navigation, search backend, and brand accent color.
</Callout>
`;

  files["src/content/docs/quickstart.mdx"] = `---
title: Quickstart
description: Run locally, customize your theme, and deploy static HTML anywhere.
section: Getting Started
order: 2
---

import { CodeGroup, Steps } from "@blaisewf/astro-docs/components";

<Steps>

1. ### Start the local dev server

   <CodeGroup labels={["pnpm", "bun", "npm"]}>

   \`\`\`bash
   pnpm dev
   \`\`\`

   \`\`\`bash
   bun run dev
   \`\`\`

   \`\`\`bash
   npm run dev
   \`\`\`

   </CodeGroup>

2. ### Add new MDX pages

   Create any \`.mdx\` file under \`src/content/docs/\` and add its link to \`src/docs.config.ts\`.

3. ### Deploy with one command

   Build static output into \`dist/\` and ship straight to Vercel, Cloudflare Pages, or Netlify:

   \`\`\`bash
   ${runCmdForPm(cfg.pm, "build")}
   npx vercel --prod
   \`\`\`

</Steps>
`;

  files["src/content/docs/components.mdx"] = `---
title: Components & Math
description: Live interactive primitives included out of the box with zero runtime dependencies.
section: Getting Started
order: 3
---

import {
  ApiEndpoint,
  Badge,
  CodeGroup,
  ${cfg.math ? "Math as Equation,\n  " : ""}ParamField,
} from "@blaisewf/astro-docs/components";

<p>
  <Badge variant="accent">Astro 5</Badge>{" "}
  <Badge variant="success">Zero runtime deps</Badge>{" "}
  <Badge variant="info">MDX Ready</Badge>
</p>

## Tabbed code blocks

<CodeGroup labels={["TypeScript", "cURL"]}>

\`\`\`ts
const res = await fetch("https://api.example.com/v1/health");
console.log(await res.json());
\`\`\`

\`\`\`bash
curl -sS https://api.example.com/v1/health
\`\`\`

</CodeGroup>

## API Reference

<ApiEndpoint
  method="POST"
  baseUrl="https://api.example.com"
  path="/v1/projects/{projectId}/deploy"
  auth="Bearer Token"
/>

<ParamField name="projectId" type="string" location="path" required>
  Unique project identifier.
</ParamField>
${
  cfg.math
    ? `
## Build-Time LaTeX Math

Inline math like $E = mc^2$ and display blocks render statically via KaTeX with zero client JS:

<Equation
  caption="Scaled Dot-Product Attention"
  label="(1)"
  formula="\\operatorname{Attention}(Q, K, V) = \\operatorname{softmax}\\!\\left(\\frac{Q K^{\\top}}{\\sqrt{d_k}}\\right) V"
/>
`
    : ""
}`;

  return files;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  if (opts.version) {
    console.log(VERSION);
    return;
  }

  console.log(`\n${c.accent}◆${c.reset} ${c.bold}@blaisewf/astro-docs${c.reset} ${c.dim}v${VERSION}${c.reset}\n`);

  const pm = opts.pm || detectPackageManager();
  if (!opts.yes && (!opts.dir || !opts.name) && input.isTTY) {
    await promptInteractive(opts);
  }

  const targetRel = opts.dir || "my-docs";
  const targetDir = resolve(process.cwd(), targetRel);
  const name = opts.name || titleFromDir(basename(targetDir));

  if (existsSync(targetDir)) {
    const existing = await readdir(targetDir);
    if (existing.length > 0) {
      console.error(`${c.red}Error:${c.reset} Directory "${targetRel}" already exists and is not empty.`);
      process.exit(1);
    }
  }

  const files = buildFiles({
    targetDir,
    name,
    pm,
    base: opts.base,
    search: opts.search,
    math: opts.math,
    ai: opts.ai,
    aiRuntime: opts.aiRuntime,
    aiProvider: opts.aiProvider,
    aiModel: opts.aiModel,
    llms: opts.llms,
    pkgSpec: opts.pkgSpec,
  });

  for (const [relPath, content] of Object.entries(files)) {
    const fullPath = join(targetDir, relPath);
    await mkdir(join(fullPath, ".."), { recursive: true });
    await writeFile(fullPath, content, "utf8");
  }

  console.log(`${c.green}✓${c.reset} Scaffolded ${c.bold}${Object.keys(files).length} files${c.reset} in ${c.bold}${targetRel}${c.reset}`);

  if (opts.install) {
    console.log(`${c.dim}→ Installing dependencies with ${pm}...${c.reset}`);
    const res = spawnSync(pm, ["install"], { cwd: targetDir, stdio: "inherit" });
    if (res.status !== 0) {
      console.warn(`${c.yellow}!${c.reset} Dependency install exited with code ${res.status}. Run "${pm} install" inside ${targetRel}.`);
    }
  }

  console.log(`
${c.green}${c.bold}Ready!${c.reset} Next steps:

  ${c.accent}cd ${targetRel}${c.reset}
  ${c.accent}${runCmdForPm(pm, "dev")}${c.reset}          ${c.dim}# start local docs server${c.reset}
  ${c.accent}${runCmdForPm(pm, "build")}${c.reset}        ${c.dim}# build static HTML + search${opts.llms ? " + llms.txt" : ""}${c.reset}
  ${c.accent}npx vercel --prod${c.reset}    ${c.dim}# deploy to production in one command${c.reset}
`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
