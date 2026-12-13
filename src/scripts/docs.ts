import type { DocsSearchEntry } from "../lib/types";

const searchDialog = document.querySelector<HTMLDialogElement>("#ad-search");
const searchInput = document.querySelector<HTMLInputElement>("#ad-search-input");
const searchResults = document.querySelector<HTMLUListElement>("#ad-search-results");
const searchStatus = document.querySelector<HTMLElement>("#ad-search-status");
const searchTrigger = document.querySelector<HTMLButtonElement>("[data-ad-open-search]");
const searchEndpoint = searchDialog?.dataset.searchEndpoint || "/docs/search.json";

const drawer = document.querySelector<HTMLDialogElement>("#ad-navigation");
const drawerTrigger = document.querySelector<HTMLButtonElement>("[data-ad-open-nav]");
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
document.querySelector("[data-ad-close-nav]")?.addEventListener("click", () => drawer?.close());
drawer?.addEventListener("close", () => drawerTrigger?.setAttribute("aria-expanded", "false"));
drawer?.addEventListener("click", (event) => {
  if (event.target === drawer) drawer.close();
  if (event.target instanceof Element && event.target.closest("a[href]")) drawer.close();
});

// Mobile ToC dropdown auto-close
const mobileToc = document.querySelector<HTMLDetailsElement>(".ad-mobile-toc");
mobileToc?.addEventListener("click", (event) => {
  if (event.target instanceof Element && event.target.closest("a")) mobileToc.open = false;
});
document.addEventListener("click", (event) => {
  if (mobileToc && event.target instanceof Node && !mobileToc.contains(event.target)) {
    mobileToc.open = false;
  }
});

// Sidebar scroll position persistence across page navigations
const sidebar = document.querySelector<HTMLElement>(".ad-sidebar");
const sidebarScrollKey = "astro-docs:sidebar-scroll";
if (sidebar) {
  try {
    const saved = sessionStorage.getItem(sidebarScrollKey);
    if (saved && desktopMq.matches) sidebar.scrollTop = Math.max(0, Number(saved));
  } catch {
    // Ignore storage failures in restricted contexts.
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

let indexCache: DocsSearchEntry[] | null = null;
async function loadIndex(): Promise<DocsSearchEntry[]> {
  if (indexCache) return indexCache;
  try {
    const res = await fetch(searchEndpoint);
    if (!res.ok) return [];
    indexCache = (await res.json()) as DocsSearchEntry[];
    return indexCache;
  } catch {
    return [];
  }
}

function renderResults(entries: DocsSearchEntry[], query: string) {
  if (!searchResults || !searchStatus) return;
  const q = query.trim().toLowerCase();
  if (!q) {
    searchStatus.textContent = "Type to search guides, concepts, and reference.";
    searchResults.innerHTML = entries
      .slice(0, 6)
      .map(
        (item) =>
          `<li><a href="${escapeHtml(item.href)}" class="ad-search-item"><div class="ad-search-item-top"><span class="ad-search-item-title">${escapeHtml(item.title)}</span><span class="ad-search-item-section">${escapeHtml(item.section)}</span></div><p class="ad-search-item-desc">${escapeHtml(item.description)}</p></a></li>`,
      )
      .join("");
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
    .slice(0, 8);

  if (scored.length === 0) {
    searchStatus.textContent = `No documentation pages matched "${query.trim()}".`;
    searchResults.innerHTML = "";
    return;
  }

  searchStatus.textContent = `${scored.length} matching ${scored.length === 1 ? "page" : "pages"}`;
  searchResults.innerHTML = scored
    .map(
      ({ entry }) =>
        `<li><a href="${escapeHtml(entry.href)}" class="ad-search-item"><div class="ad-search-item-top"><span class="ad-search-item-title">${escapeHtml(entry.title)}</span><span class="ad-search-item-section">${escapeHtml(entry.section)}</span></div><p class="ad-search-item-desc">${escapeHtml(entry.description)}</p></a></li>`,
    )
    .join("");
}

async function openSearch() {
  if (!searchDialog || !searchInput) return;
  if (drawer?.open) drawer.close();
  if (!searchDialog.open) searchDialog.showModal();
  searchTrigger?.setAttribute("aria-expanded", "true");
  searchInput.focus();
  const entries = await loadIndex();
  renderResults(entries, searchInput.value);
}

searchTrigger?.addEventListener("click", () => void openSearch());
document.querySelector("[data-ad-close-search]")?.addEventListener("click", () => searchDialog?.close());
searchDialog?.addEventListener("close", () => searchTrigger?.setAttribute("aria-expanded", "false"));
searchDialog?.addEventListener("click", (event) => {
  if (event.target === searchDialog) searchDialog.close();
});
searchInput?.addEventListener("input", async () => {
  const entries = await loadIndex();
  renderResults(entries, searchInput.value);
});
window.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (searchDialog?.open) searchDialog.close();
    else void openSearch();
  }
});

// Language + Copy header bar on every code block
document.querySelectorAll<HTMLPreElement>(".ad-prose pre").forEach((pre) => {
  if (pre.parentElement?.classList.contains("ad-code-wrap")) return;
  const wrap = document.createElement("div");
  wrap.className = "ad-code-wrap";
  const bar = document.createElement("div");
  bar.className = "ad-code-bar";
  const lang = document.createElement("span");
  lang.textContent = pre.dataset.language || "code";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "ad-copy-btn";
  btn.textContent = "Copy";
  btn.setAttribute("aria-label", "Copy code to clipboard");
  btn.addEventListener("click", async () => {
    const code = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
    try {
      await navigator.clipboard.writeText(code.trimEnd());
      btn.textContent = "Copied";
      window.setTimeout(() => {
        btn.textContent = "Copy";
      }, 1500);
    } catch {
      btn.textContent = "Failed";
    }
  });

  bar.append(lang, btn);
  pre.parentNode?.insertBefore(wrap, pre);
  wrap.append(bar, pre);
});

// Scroll-spy for right-hand "On this page" ToC
const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".ad-toc a[href^='#']"));
if (tocLinks.length > 0 && "IntersectionObserver" in window) {
  const headings = tocLinks
    .map((link) => document.getElementById(link.getAttribute("href")!.slice(1)))
    .filter((el): el is HTMLElement => el !== null);

  const setActive = (id: string) => {
    tocLinks.forEach((link) => {
      link.setAttribute("data-active", String(link.getAttribute("href") === `#${id}`));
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
