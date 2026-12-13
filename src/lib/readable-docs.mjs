import { readFile, writeFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

async function importPeer(specifier) {
  try {
    return await import(specifier);
  } catch {
    const req = createRequire(join(process.cwd(), "package.json"));
    const resolved = req.resolve(specifier);
    return await import(pathToFileURL(resolved).href);
  }
}

const hasClass = (node, name) => node.properties?.className?.includes(name);
const find = (node, predicate) =>
  predicate(node)
    ? node
    : node.children?.map((child) => find(child, predicate)).find(Boolean);
const text = (node) =>
  node.type === "text" ? node.value : (node.children ?? []).map(text).join("");
const element = (tagName, children, properties = {}) => ({
  type: "element",
  tagName,
  properties,
  children,
});
const plain = (value) => ({ type: "text", value });

function clean(node, canonical) {
  const props = node.properties ?? {};
  if (
    ["script", "style", "template", "dialog", "button"].includes(
      node.tagName,
    ) ||
    hasClass(node, "sr-only") ||
    hasClass(node, "adocs-sr-only") ||
    hasClass(node, "screenshot-enlarge") ||
    props.ariaHidden === "true" ||
    props.role === "status"
  ) {
    return null;
  }
  if (node.tagName === "docs-math") {
    const tex = (props.dataFormula ?? "").trim();
    return element("p", [plain(`$$\n${tex}\n$$`)]);
  }
  if (hasClass(node, "katex-display")) {
    const ann = find(
      node,
      (child) =>
        child.tagName === "annotation" &&
        child.properties?.encoding === "application/x-tex",
    );
    const tex = ann ? text(ann).trim() : text(node).trim();
    return element("p", [plain(`$$\n${tex}\n$$`)]);
  }
  if (hasClass(node, "katex")) {
    const ann = find(
      node,
      (child) =>
        child.tagName === "annotation" &&
        child.properties?.encoding === "application/x-tex",
    );
    const tex = ann ? text(ann).trim() : text(node).trim();
    return plain(`$${tex}$`);
  }
  if (node.tagName === "docs-api-endpoint") {
    const methodNode = find(node, (child) => hasClass(child, "adocs-http-method"));
    const method = methodNode ? text(methodNode).trim() : "";
    const url = props.dataUrl ?? "";
    return element("p", [
      element("code", [plain(method ? `${method} ${url}` : url)]),
    ]);
  }
  if (node.tagName === "docs-command") {
    return element("pre", [
      element("code", [plain(props.dataCommand ?? "")], {
        className: [`language-${props.dataShell ?? "bash"}`],
      }),
    ]);
  }
  if (node.tagName === "docs-path") {
    const description = find(
      node,
      (child) =>
        hasClass(child, "docs-path-description") ||
        hasClass(child, "adocs-path-description"),
    );
    return element("p", [
      element("code", [plain(props.dataPath ?? "")]),
      ...(description ? [plain(`: ${text(description)}`)] : []),
    ]);
  }
  if (hasClass(node, "svg-diagram") || hasClass(node, "adocs-diagram")) {
    const title = find(node, (child) => child.tagName === "figcaption");
    const description = find(
      node,
      (child) =>
        hasClass(child, "svg-diagram-description") ||
        hasClass(child, "adocs-diagram-description"),
    );
    const svg = find(node, (child) => child.tagName === "svg");
    const nodes = svg?.children?.filter((child) => child.tagName === "g") ?? [];
    const labels = nodes.map((group) =>
      group.children
        .filter((child) => child.tagName === "text")
        .map((label) => label.children.map(text).join(" "))
        .join(": "),
    );
    return element("div", [
      ...(title ? [element("p", [element("strong", [plain(text(title))])])] : []),
      element(
        "ul",
        labels.map((label) => element("li", [element("p", [plain(label)])])),
      ),
      ...(description ? [element("p", [plain(text(description))])] : []),
    ]);
  }
  if (node.tagName === "svg") return null;
  if (props.href) props.href = new URL(props.href, canonical).href;
  if (props.src) props.src = new URL(props.src, canonical).href;
  // Preserve hidden tab panels and collapsed disclosures in machine-readable Markdown.
  delete props.hidden;
  if (node.children) {
    node.children = node.children
      .map((child) => clean(child, canonical))
      .filter(Boolean);
  }
  return node;
}

/**
 * Post-build generator that turns rendered Astro docs HTML in `distDir` into
 * clean per-page `index.md` mirrors, `/llms.txt`, and `/llms-full.txt`.
 *
 * Requires optional peer dependencies: `hast-util-from-html`, `hast-util-to-mdast`,
 * `mdast-util-to-markdown`, and `mdast-util-gfm-table`.
 */
export async function generateReadableDocs(options) {
  const {
    distDir,
    siteTitle,
    summary = "",
    notes = "",
    basePath = "/",
    llmsFilename = "llms.txt",
    llmsFullFilename = "llms-full.txt",
  } = options;

  const [
    { fromHtml },
    { toMdast },
    { toMarkdown },
    { gfmTableToMarkdown },
  ] = await Promise.all([
    importPeer("hast-util-from-html"),
    importPeer("hast-util-to-mdast"),
    importPeer("mdast-util-to-markdown"),
    importPeer("mdast-util-gfm-table"),
  ]);

  const normalizedBase =
    !basePath || basePath === "/"
      ? "/"
      : `/${basePath.replace(/^\/+|\/+$/g, "")}/`;

  const files = (await readdir(distDir, { recursive: true })).filter((file) =>
    file.endsWith("index.html"),
  );
  const documents = [];

  for (const file of files) {
    const tree = fromHtml(await readFile(join(distDir, file), "utf8"));
    if (
      find(
        tree,
        (node) =>
          node.tagName === "meta" &&
          node.properties?.name === "robots" &&
          node.properties.content?.includes("noindex"),
      )
    ) {
      continue;
    }

    const canonical = find(
      tree,
      (node) =>
        node.tagName === "link" && node.properties?.rel?.includes("canonical"),
    )?.properties.href;
    const title = find(tree, (node) => node.tagName === "h1");
    const description =
      find(
        tree,
        (node) =>
          node.tagName === "meta" && node.properties?.name === "description",
      )?.properties.content ?? "";
    const content = find(
      tree,
      (node) => hasClass(node, "prose") || hasClass(node, "adocs-prose"),
    );

    if (!canonical || !title || !content) {
      if (normalizedBase !== "/") continue;
      throw new Error(`Missing documentation metadata: ${file}`);
    }

    const pathname = new URL(canonical).pathname;
    if (normalizedBase !== "/" && !pathname.startsWith(normalizedBase)) {
      continue;
    }

    const body = toMarkdown(toMdast(clean(content, canonical)), {
      extensions: [gfmTableToMarkdown()],
      fences: true,
      bullet: "-",
    });
    const titleText = text(title).trim();
    const markdown = `# ${titleText}\n\n${description}\n\nCanonical URL: ${canonical}\n\n${body}`;
    const output = join(dirname(file), "index.md");
    await writeFile(join(distDir, output), markdown);
    documents.push({ title: titleText, description, canonical, markdown });
  }

  documents.sort((a, b) => a.canonical.localeCompare(b.canonical));
  const home =
    documents.find((doc) => new URL(doc.canonical).pathname === normalizedBase) ??
    documents[0];
  if (!home) throw new Error("Missing documentation home page");

  const origin = new URL(home.canonical).origin;
  const index = [`# ${siteTitle}`];
  if (summary) index.push("", `> ${summary}`);
  if (notes) index.push("", notes);
  index.push("", "## Documentation");

  for (const doc of documents) {
    const pathname = new URL(doc.canonical).pathname;
    const suffix = pathname.endsWith("/") ? `${pathname}index.md` : `${pathname}/index.md`;
    doc.url = new URL(suffix, origin).href;
    index.push(`- [${doc.title}](${doc.url}): ${doc.description}`);
  }

  index.push(
    "",
    "## Optional",
    `- [Complete documentation](${origin}/${llmsFullFilename}): All guides in one file.`,
    "",
  );

  await writeFile(join(distDir, llmsFilename), index.join("\n"));
  await writeFile(
    join(distDir, llmsFullFilename),
    `# ${siteTitle} (complete)\n\n${documents.map((doc) => doc.markdown).join("\n---\n\n")}`,
  );

  return {
    count: documents.length,
    documents,
    llmsPath: join(distDir, llmsFilename),
    llmsFullPath: join(distDir, llmsFullFilename),
  };
}
