interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderMarkdownSafe(md: string): string {
  const codeBlocks: string[] = [];
  const withPlaceholders = md.replace(
    /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g,
    (_, lang: string, code: string) => {
      const idx = codeBlocks.length;
      const safeLang = escapeHtml(lang || "code");
      codeBlocks.push(
        `<div class="adocs-ai-code"><div class="adocs-ai-code-lang">${safeLang}</div><pre><code>${escapeHtml(code.trimEnd())}</code></pre></div>`,
      );
      return `\u0000CODE${idx}\u0000`;
    },
  );

  let html = escapeHtml(withPlaceholders);
  html = html.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g,
    (_, label: string, href: string) => {
      const external = /^https?:\/\//i.test(href);
      return `<a href="${href}"${external ? ' target="_blank" rel="noreferrer"' : ""}>${label}</a>`;
    },
  );

  const lines = html.split("\n");
  const out: string[] = [];
  let inList = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      continue;
    }
    if (/^\u0000CODE\d+\u0000$/.test(line)) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(line);
      continue;
    }
    const hMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (hMatch) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<h4>${hMatch[1]}</h4>`);
      continue;
    }
    const liMatch = line.match(/^[-*]\s+(.+)$/);
    if (liMatch) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${liMatch[1]}</li>`);
      continue;
    }
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
    out.push(`<p>${line}</p>`);
  }
  if (inList) out.push("</ul>");

  return out
    .join("\n")
    .replace(/\u0000CODE(\d+)\u0000/g, (_, idx: string) => codeBlocks[Number(idx)] ?? "");
}

function formatToolPill(name: string, args: Record<string, unknown>): string {
  if (name === "search_docs" && args.query) return `search_docs("${String(args.query)}")`;
  if (name === "read_doc_page" && args.path) return `read_doc_page("${String(args.path)}")`;
  if (name === "list_docs") return "list_docs(/llms.txt)";
  return name;
}

function initAiAssistant() {
  const dialog = document.getElementById("adocs-ai") as HTMLDialogElement | null;
  if (!dialog || dialog.dataset.ready === "true") return;
  dialog.dataset.ready = "true";

  const endpoint = dialog.dataset.endpoint || "";
  const currentMdUrl = dialog.dataset.currentMd || "";
  if (!endpoint) return;

  const openButtons = document.querySelectorAll<HTMLButtonElement>("[data-adocs-open-ai]");
  const closeButton = dialog.querySelector<HTMLButtonElement>("[data-adocs-close-ai]");
  const clearChatBtn = dialog.querySelector<HTMLButtonElement>("[data-adocs-ai-clear]");
  const messagesEl = dialog.querySelector<HTMLElement>("[data-adocs-ai-messages]");
  const emptyStateEl = dialog.querySelector<HTMLElement>("[data-adocs-ai-empty]");
  const form = dialog.querySelector<HTMLFormElement>("[data-adocs-ai-form]");
  const promptInput = dialog.querySelector<HTMLTextAreaElement>("[data-adocs-ai-input]");
  const sendBtn = dialog.querySelector<HTMLButtonElement>("[data-adocs-ai-send]");
  const stopBtn = dialog.querySelector<HTMLButtonElement>("[data-adocs-ai-stop]");

  let history: ChatMessage[] = [];
  let cachedCurrentMd: string | null = null;
  let activeAbort: AbortController | null = null;

  const openDialog = () => {
    if (dialog.open) return;
    dialog.showModal();
    openButtons.forEach((b) => b.setAttribute("aria-expanded", "true"));
    promptInput?.focus();
  };

  const closeDialog = () => {
    if (!dialog.open) return;
    activeAbort?.abort();
    dialog.close();
    openButtons.forEach((b) => b.setAttribute("aria-expanded", "false"));
  };

  openButtons.forEach((b) => b.addEventListener("click", openDialog));
  closeButton?.addEventListener("click", closeDialog);
  clearChatBtn?.addEventListener("click", () => {
    activeAbort?.abort();
    history = [];
    if (messagesEl) messagesEl.innerHTML = "";
    if (emptyStateEl) emptyStateEl.hidden = false;
  });

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) closeDialog();
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeDialog();
    }
  });

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "i") {
      e.preventDefault();
      if (dialog.open) closeDialog();
      else openDialog();
    }
  });

  dialog.querySelectorAll<HTMLButtonElement>("[data-adocs-ai-suggest]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = btn.dataset.adocsAiSuggest || btn.textContent?.trim() || "";
      if (!q || !promptInput) return;
      promptInput.value = q;
      form?.requestSubmit();
    });
  });

  const getCurrentPagePayload = async () => {
    const title =
      document.getElementById("adocs-article-title")?.textContent?.trim() ||
      document.title;
    const path = window.location.pathname;
    if (cachedCurrentMd === null) {
      if (currentMdUrl) {
        try {
          const res = await fetch(currentMdUrl);
          cachedCurrentMd = res.ok ? (await res.text()).slice(0, 5000) : "";
        } catch {
          cachedCurrentMd = "";
        }
      } else {
        cachedCurrentMd = "";
      }
      if (!cachedCurrentMd) {
        cachedCurrentMd = (
          document.querySelector<HTMLElement>("article.adocs-prose")?.innerText?.trim() || ""
        )
          .replace(/\s+/g, " ")
          .slice(0, 4000);
      }
    }
    return { title, path, markdown: cachedCurrentMd };
  };

  const setStreaming = (busy: boolean) => {
    if (sendBtn) sendBtn.hidden = busy;
    if (stopBtn) stopBtn.hidden = !busy;
    if (promptInput) promptInput.disabled = busy;
  };

  stopBtn?.addEventListener("click", () => activeAbort?.abort());

  promptInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form?.requestSubmit();
    }
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const question = promptInput?.value.trim() || "";
    if (!question) return;

    if (promptInput) promptInput.value = "";
    if (emptyStateEl) emptyStateEl.hidden = true;

    const userWrap = document.createElement("div");
    userWrap.className = "adocs-ai-msg adocs-ai-msg-user";
    userWrap.innerHTML = `<div class="adocs-ai-msg-body"><p>${escapeHtml(question)}</p></div>`;
    messagesEl?.append(userWrap);
    history.push({ role: "user", content: question });

    const assistantWrap = document.createElement("div");
    assistantWrap.className = "adocs-ai-msg adocs-ai-msg-assistant";
    const toolsBar = document.createElement("div");
    toolsBar.className = "adocs-ai-sources";
    toolsBar.hidden = true;
    const assistantBody = document.createElement("div");
    assistantBody.className = "adocs-ai-msg-body";
    assistantBody.innerHTML = `<p class="adocs-ai-thinking">Thinking…</p>`;
    assistantWrap.append(toolsBar, assistantBody);
    messagesEl?.append(assistantWrap);
    if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;

    const abort = new AbortController();
    activeAbort = abort;
    setStreaming(true);

    let accumulated = "";
    try {
      const currentPage = await getCurrentPagePayload();
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abort.signal,
        body: JSON.stringify({ messages: history, currentPage }),
      });

      if (!res.ok) {
        let errMsg = `HTTP ${res.status}`;
        try {
          const j = await res.json();
          if (j?.error) errMsg = String(j.error);
        } catch {
          // ignore
        }
        throw new Error(errMsg);
      }

      const reader = res.body?.getReader();
      if (!reader) return;
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const json = JSON.parse(payload);
            if (json.error) throw new Error(String(json.error));
            if (json.adocs_tool?.name) {
              toolsBar.hidden = false;
              const pill = document.createElement("span");
              pill.className = "adocs-ai-tool-pill";
              pill.textContent = `✦ ${formatToolPill(json.adocs_tool.name, json.adocs_tool.args ?? {})}`;
              toolsBar.append(pill);
            }
            const delta = json.choices?.[0]?.delta?.content;
            if (typeof delta === "string") {
              accumulated += delta;
              assistantBody.innerHTML = renderMarkdownSafe(accumulated);
              if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;
            }
          } catch (inner) {
            if (inner instanceof Error && inner.message && !inner.message.includes("JSON")) {
              throw inner;
            }
          }
        }
      }

      if (accumulated) {
        history.push({ role: "assistant", content: accumulated });
      } else {
        assistantBody.innerHTML = `<p class="adocs-ai-error">No response received from AI endpoint.</p>`;
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        const msg = err instanceof Error ? err.message : String(err);
        assistantBody.innerHTML = `<p class="adocs-ai-error">${escapeHtml(msg)}</p>`;
      }
    } finally {
      activeAbort = null;
      setStreaming(false);
      promptInput?.focus();
    }
  });
}

initAiAssistant();
document.addEventListener("astro:page-load", initAiAssistant);
