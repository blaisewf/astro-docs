import type { DocsSearchEntry } from "../lib/types";

const searchDialog = document.querySelector<HTMLDialogElement>("#adocs-search");
const searchInput = document.querySelector<HTMLInputElement>("#adocs-search-input");
const searchResults = document.querySelector<HTMLUListElement>("#adocs-search-results");
const searchStatus = document.querySelector<HTMLElement>("#adocs-search-status");
const searchTrigger = document.querySelector<HTMLButtonElement>("[data-adocs-open-search]");
const searchProvider = searchDialog?.dataset.searchProvider || "json";
const searchEndpoint = searchDialog?.dataset.searchEndpoint || "/docs/search.json";
const searchEmptyStatus =
  searchDialog?.dataset.searchEmpty || "Type to search guides, concepts, and reference.";
const searchNoResults =
  searchDialog?.dataset.searchNoResults || "No matching documentation pages found.";

const drawer = document.querySelector<HTMLDialogElement>("#adocs-navigation");
const drawerTrigger = document.querySelector<HTMLButtonElement>("[data-adocs-open-nav]");
const desktopMq = matchMedia("(min-width: 1024px)");

// Mobile drawer management
const syncDrawer = () => {
  if (desktopMq.matches && drawer?.open) drawer.close();
  drawerTrigger?.setAttribute("aria-expanded", "false");
};
syncDrawer();
desktopMq.addEventListener("change", syncDrawer);

drawerTrigger?.addEventListener("click", () => {
  if (desktopMq.matches || !drawer || drawer.open) return;
  drawer.showModal();
  drawerTrigger.setAttribute("aria-expanded", "true");
});
document.querySelector("[data-adocs-close-nav]")?.addEventListener("click", () => drawer?.close());
drawer?.addEventListener("close", () => drawerTrigger?.setAttribute("aria-expanded", "false"));
drawer?.addEventListener("click", (event) => {
  if (event.target === drawer) {
    const rect = drawer.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      drawer.close();
    }
  }
  if (event.target instanceof Element && event.target.closest("a[href]")) drawer.close();
});

// Mobile ToC dropdown auto-close & Escape handling
const mobileToc = document.querySelector<HTMLDetailsElement>(".adocs-mobile-toc");
mobileToc?.addEventListener("click", (event) => {
  if (event.target instanceof Element && event.target.closest("a")) mobileToc.open = false;
});
mobileToc?.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    mobileToc.open = false;
    mobileToc.querySelector<HTMLElement>("summary")?.focus();
  }
});
document.addEventListener("click", (event) => {
  if (mobileToc && event.target instanceof Node && !mobileToc.contains(event.target)) {
    mobileToc.open = false;
  }
});

// Sidebar scroll position persistence across page navigations (font-metrics safe)
const sidebar = document.querySelector<HTMLElement>(".adocs-sidebar");
const siteSlug = document.body.dataset.adocsSite || "default";
const sidebarScrollKey = `astro-docs:${siteSlug}:sidebar-scroll`;
if (sidebar) {
  let savedScroll: number | undefined;
  try {
    const stored = sessionStorage.getItem(sidebarScrollKey);
    if (stored !== null && Number.isFinite(Number(stored))) {
      savedScroll = Math.max(0, Number(stored));
    }
  } catch {
    // Ignore storage failures in restricted contexts.
  }

  const restoreScroll = () => {
    if (desktopMq.matches && savedScroll !== undefined) {
      sidebar.scrollTop = savedScroll;
    }
  };
  restoreScroll();

  let interacted = false;
  for (const evt of ["pointerdown", "wheel", "keydown", "focusin"]) {
    sidebar.addEventListener(
      evt,
      () => {
        interacted = true;
      },
      { once: true },
    );
  }
  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (!interacted) restoreScroll();
    });
  }

  const saveScroll = () => {
    if (!desktopMq.matches) return;
    try {
      sessionStorage.setItem(sidebarScrollKey, String(sidebar.scrollTop));
    } catch {
      // Ignore storage failures.
    }
  };
  sidebar.addEventListener("click", (e) => {
    if (e.target instanceof Element && e.target.closest("a[href]")) saveScroll();
  });
  window.addEventListener("pagehide", saveScroll);
}

// Copy page as Markdown button (Mintlify/Fumadocs LLM workflow helper)
const copyMdBtn = document.querySelector<HTMLButtonElement>("[data-adocs-copy-md]");
if (copyMdBtn) {
  const mdUrl = copyMdBtn.dataset.adocsCopyMd!;
  const label = copyMdBtn.querySelector<HTMLElement>("[data-copy-md-label]");
  let reset: ReturnType<typeof setTimeout> | undefined;
  copyMdBtn.addEventListener("click", async () => {
    clearTimeout(reset);
    try {
      const res = await fetch(mdUrl);
      const text = res.ok
        ? await res.text()
        : (document.querySelector(".adocs-prose")?.textContent?.trim() ?? "");
      await navigator.clipboard.writeText(text);
      if (label) label.textContent = "Copied";
    } catch {
      if (label) label.textContent = "Copy failed";
    }
    reset = setTimeout(() => {
      if (label) label.textContent = "Copy Markdown";
    }, 1800);
  });
}

// Keyboard shortcut label (⌘ K vs Ctrl K)
const kbd = searchTrigger?.querySelector("kbd");
if (kbd) {
  kbd.textContent = /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘ K" : "Ctrl K";
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Active keyboard selection inside ⌘K search results
let activeSearchIndex = -1;
function setActiveSearchItem(nextIndex: number) {
  if (!searchResults) return;
  const links = Array.from(searchResults.querySelectorAll<HTMLAnchorElement>("a.adocs-search-item"));
  if (links.length === 0) {
    activeSearchIndex = -1;
    return;
  }
  activeSearchIndex = ((nextIndex % links.length) + links.length) % links.length;
  links.forEach((link, idx) => {
    const selected = idx === activeSearchIndex;
    link.setAttribute("data-selected", String(selected));
    if (selected) link.scrollIntoView({ block: "nearest" });
  });
}

// Built-in JSON search provider
let jsonIndexCache: DocsSearchEntry[] | null = null;
async function loadJsonIndex(): Promise<DocsSearchEntry[]> {
  if (jsonIndexCache) return jsonIndexCache;
  try {
    const res = await fetch(searchEndpoint);
    if (!res.ok) return [];
    jsonIndexCache = (await res.json()) as DocsSearchEntry[];
    return jsonIndexCache;
  } catch {
    return [];
  }
}

function renderJsonResults(entries: DocsSearchEntry[], query: string) {
  if (!searchResults || !searchStatus) return;
  activeSearchIndex = -1;
  const q = query.trim().toLowerCase();
  if (!q) {
    searchStatus.textContent = searchEmptyStatus;
    searchResults.innerHTML = entries
      .slice(0, 6)
      .map(
        (item) =>
          `<li><a href="${escapeHtml(item.href)}" class="adocs-search-item"><div class="adocs-search-item-top"><span class="adocs-search-item-title">${escapeHtml(item.title)}</span><span class="adocs-search-item-section">${escapeHtml(item.section)}</span></div><p class="adocs-search-item-desc">${escapeHtml(item.description)}</p></a></li>`,
      )
      .join("");
    if (entries.length > 0) setActiveSearchItem(0);
    return;
  }

  const terms = q.split(/\s+/).filter(Boolean);
  const scored = entries
    .map((entry) => {
      const titleL = entry.title.toLowerCase();
      const headL = entry.headings.join(" ").toLowerCase();
      const descL = entry.description.toLowerCase();
      const bodyL = entry.body.toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (titleL.includes(term)) score += 10;
        if (headL.includes(term)) score += 5;
        if (descL.includes(term)) score += 3;
        if (bodyL.includes(term)) score += 1;
      }
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  if (scored.length === 0) {
    searchStatus.textContent = searchNoResults;
    searchResults.innerHTML = "";
    return;
  }

  searchStatus.textContent = `${scored.length} matching ${scored.length === 1 ? "page" : "pages"}`;
  searchResults.innerHTML = scored
    .map(
      ({ entry }) =>
        `<li><a href="${escapeHtml(entry.href)}" class="adocs-search-item"><div class="adocs-search-item-top"><span class="adocs-search-item-title">${escapeHtml(entry.title)}</span><span class="adocs-search-item-section">${escapeHtml(entry.section)}</span></div><p class="adocs-search-item-desc">${escapeHtml(entry.description)}</p></a></li>`,
    )
    .join("");
  setActiveSearchItem(0);
}

// Optional Pagefind search provider
type PagefindResult = {
  data(): Promise<{ url: string; meta: { title?: string }; excerpt: string }>;
};
type PagefindApi = {
  search(query: string): Promise<{ results: PagefindResult[] }>;
};
let pagefindPromise: Promise<PagefindApi> | undefined;
let searchGeneration = 0;
let searchTimer: ReturnType<typeof setTimeout> | undefined;

function runPagefindSearch(query: string) {
  if (!searchResults || !searchStatus) return;
  clearTimeout(searchTimer);
  activeSearchIndex = -1;
  const request = ++searchGeneration;
  const trimmed = query.trim();
  searchResults.replaceChildren();
  if (!trimmed) {
    searchStatus.textContent = searchEmptyStatus;
    return;
  }
  searchStatus.textContent = "Searching…";
  searchTimer = setTimeout(async () => {
    try {
      pagefindPromise ??= (
        import(/* @vite-ignore */ searchEndpoint) as Promise<PagefindApi>
      ).catch((error) => {
        pagefindPromise = undefined;
        throw error;
      });
      const api = await pagefindPromise;
      const found = await api.search(trimmed);
      const matches = await Promise.all(
        found.results.slice(0, 12).map((r) => r.data()),
      );
      if (request !== searchGeneration) return;

      searchStatus.textContent = found.results.length
        ? `${found.results.length} ${found.results.length === 1 ? "result" : "results"}`
        : searchNoResults;

      for (const match of matches) {
        const li = document.createElement("li");
        const link = document.createElement("a");
        link.href = match.url;
        link.className = "adocs-search-item";
        const top = document.createElement("div");
        top.className = "adocs-search-item-top";
        const title = document.createElement("span");
        title.className = "adocs-search-item-title";
        title.textContent = match.meta.title ?? "Documentation";
        top.append(title);
        const excerpt = document.createElement("p");
        excerpt.className = "adocs-search-item-desc";
        excerpt.textContent =
          new DOMParser().parseFromString(match.excerpt, "text/html").body
            .textContent ?? "";
        link.append(top, excerpt);
        li.append(link);
        searchResults.append(li);
      }
      if (matches.length > 0) setActiveSearchItem(0);
    } catch {
      if (request === searchGeneration) {
        searchStatus.textContent =
          "Search is unavailable. Use the sidebar to browse the documentation.";
      }
    }
  }, 150);
}

async function openSearch() {
  if (!searchDialog || !searchInput) return;
  if (drawer?.open) drawer.close();
  if (!searchDialog.open) searchDialog.showModal();
  searchTrigger?.setAttribute("aria-expanded", "true");
  searchInput.focus();
  if (searchProvider === "pagefind") {
    runPagefindSearch(searchInput.value);
  } else {
    const entries = await loadJsonIndex();
    renderJsonResults(entries, searchInput.value);
  }
}

searchTrigger?.addEventListener("click", () => void openSearch());
document.querySelector("[data-adocs-close-search]")?.addEventListener("click", () => searchDialog?.close());
searchDialog?.addEventListener("close", () => searchTrigger?.setAttribute("aria-expanded", "false"));
searchDialog?.addEventListener("click", (event) => {
  if (event.target !== searchDialog) return;
  const box = searchDialog.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  ) {
    searchDialog.close();
  }
});
searchDialog?.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    searchDialog.close();
  }
});
searchInput?.addEventListener("input", async () => {
  if (searchProvider === "pagefind") {
    runPagefindSearch(searchInput.value);
  } else {
    const entries = await loadJsonIndex();
    renderJsonResults(entries, searchInput.value);
  }
});
searchInput?.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    setActiveSearchItem(activeSearchIndex + 1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    setActiveSearchItem(activeSearchIndex - 1);
  } else if (event.key === "Enter" && activeSearchIndex >= 0 && searchResults) {
    const links = searchResults.querySelectorAll<HTMLAnchorElement>("a.adocs-search-item");
    const target = links[activeSearchIndex];
    if (target) {
      event.preventDefault();
      window.location.href = target.href;
    }
  }
});
window.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (searchDialog?.open) searchDialog.close();
    else void openSearch();
  }
});

// Language + Copy header bar on fenced code blocks (skips <Command> blocks)
document
  .querySelectorAll<HTMLPreElement>(".adocs-prose pre:not(.adocs-command-code):not(.docs-command-code)")
  .forEach((pre) => {
    if (
      pre.parentElement?.classList.contains("adocs-code-wrap") ||
      pre.closest("docs-code-group")
    ) {
      return;
    }
    const wrap = document.createElement("div");
    wrap.className = "adocs-code-wrap";
    const bar = document.createElement("div");
    bar.className = "adocs-code-bar";
    const lang = document.createElement("span");
    lang.textContent = pre.dataset.language || "code";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "adocs-copy-btn";
    btn.textContent = "Copy";
    btn.setAttribute("aria-label", "Copy code to clipboard");

    const status = document.createElement("span");
    status.className = "adocs-sr-only";
    status.setAttribute("role", "status");

    let reset: ReturnType<typeof setTimeout> | undefined;
    btn.addEventListener("click", async () => {
      clearTimeout(reset);
      const code = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
      try {
        await navigator.clipboard.writeText(code.trimEnd());
        btn.textContent = "Copied";
        status.textContent = "Code copied.";
      } catch {
        btn.textContent = "Failed";
        status.textContent = "Copy unavailable. Select and copy the code instead.";
      }
      reset = setTimeout(() => {
        btn.textContent = "Copy";
        status.textContent = "";
      }, 1800);
    });

    bar.append(lang, btn);
    pre.parentNode?.insertBefore(wrap, pre);
    wrap.append(bar, pre, status);
  });

// Scroll-spy for desktop & mobile "On this page" ToC
const tocLinks = Array.from(
  document.querySelectorAll<HTMLAnchorElement>(
    ".adocs-toc a[href^='#'], .adocs-mobile-toc a[href^='#']",
  ),
);
if (tocLinks.length > 0 && "IntersectionObserver" in window) {
  const seen = new Set<string>();
  const headings: HTMLElement[] = [];
  for (const link of tocLinks) {
    const id = link.getAttribute("href")!.slice(1);
    if (seen.has(id)) continue;
    seen.add(id);
    const el = document.getElementById(id);
    if (el) headings.push(el);
  }

  const setActive = (id: string) => {
    tocLinks.forEach((link) => {
      const match = link.getAttribute("href") === `#${id}`;
      link.setAttribute("data-active", String(match));
      if (match) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
          break;
        }
      }
    },
    { rootMargin: "-15% 0px -75% 0px", threshold: 0 },
  );
  headings.forEach((h) => observer.observe(h));
  if (headings[0]) setActive(headings[0].id);
}
