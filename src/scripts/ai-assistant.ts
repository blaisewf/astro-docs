import type { DocsAiProviderId, DocsSearchEntry } from "../lib/types";

interface ProviderMeta {
  id: string;
  label: string;
  defaultModel: string;
  models: string[];
  endpoint: string;
  requiresKey: boolean;
  keyPlaceholder: string;
  docsUrl: string;
  showBaseUrl?: boolean;
}

const PROVIDERS: Record<string, ProviderMeta> = {
  openai: {
    id: "openai",
    label: "OpenAI",
    defaultModel: "gpt-4o-mini",
    models: ["gpt-4o-mini", "gpt-4o", "o4-mini", "gpt-4.1-mini"],
    endpoint: "https://api.openai.com/v1/chat/completions",
    requiresKey: true,
    keyPlaceholder: "sk-...",
    docsUrl: "https://platform.openai.com/api-keys",
  },
  anthropic: {
    id: "anthropic",
    label: "Anthropic (Claude)",
    defaultModel: "claude-sonnet-4-20250514",
    models: [
      "claude-sonnet-4-20250514",
      "claude-3-5-haiku-latest",
      "claude-opus-4-20250514",
    ],
    endpoint: "https://api.anthropic.com/v1/messages",
    requiresKey: true,
    keyPlaceholder: "sk-ant-...",
    docsUrl: "https://console.anthropic.com/settings/keys",
  },
  gemini: {
    id: "gemini",
    label: "Google Gemini",
    defaultModel: "gemini-2.5-flash",
    models: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"],
    endpoint: "https://generativelanguage.googleapis.com/v1beta/models",
    requiresKey: true,
    keyPlaceholder: "AIza...",
    docsUrl: "https://aistudio.google.com/apikey",
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter",
    defaultModel: "openai/gpt-4o-mini",
    models: [
      "openai/gpt-4o-mini",
      "anthropic/claude-sonnet-4",
      "google/gemini-2.5-flash",
      "deepseek/deepseek-r1",
    ],
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    requiresKey: true,
    keyPlaceholder: "sk-or-v1-...",
    docsUrl: "https://openrouter.ai/keys",
  },
  groq: {
    id: "groq",
    label: "Groq",
    defaultModel: "llama-3.3-70b-versatile",
    models: [
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
      "qwen/qwen3-32b",
    ],
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    requiresKey: true,
    keyPlaceholder: "gsk_...",
    docsUrl: "https://console.groq.com/keys",
  },
  ollama: {
    id: "ollama",
    label: "Ollama (Local · Free)",
    defaultModel: "llama3.2",
    models: ["llama3.2", "qwen2.5-coder:7b", "mistral", "gemma3"],
    endpoint: "http://localhost:11434/v1/chat/completions",
    requiresKey: false,
    keyPlaceholder: "Optional (no key needed locally)",
    docsUrl: "https://ollama.com",
    showBaseUrl: true,
  },
  custom: {
    id: "custom",
    label: "Custom OpenAI-Compatible",
    defaultModel: "gpt-4o-mini",
    models: ["gpt-4o-mini", "deepseek-chat", "mistral-small-latest"],
    endpoint: "https://api.openai.com/v1/chat/completions",
    requiresKey: false,
    keyPlaceholder: "Bearer token (optional for proxies)",
    docsUrl: "",
    showBaseUrl: true,
  },
};

interface StoredSettings {
  provider: string;
  models: Record<string, string>;
  keys: Record<string, string>;
  baseUrls: Record<string, string>;
}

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

function initAiAssistant() {
  const dialog = document.getElementById("adocs-ai") as HTMLDialogElement | null;
  if (!dialog || dialog.dataset.ready === "true") return;
  dialog.dataset.ready = "true";

  const siteKey = document.body.dataset.adocsSite || "default";
  const storageKey = `adocs:ai:${siteKey}`;

  const defaultProvider = dialog.dataset.defaultProvider || "openai";
  const proxyUrl = dialog.dataset.proxyUrl || "";
  const customSystem = dialog.dataset.systemPrompt || "";
  const contextEndpoint = dialog.dataset.contextEndpoint || "";
  const llmsTxtUrl = dialog.dataset.llmsTxt || "";
  const currentMdUrl = dialog.dataset.currentMd || "";
  const mdSuffix = dialog.dataset.mdSuffix || "";
  let defaultModelsOverride: Record<string, string> = {};
  try {
    if (dialog.dataset.defaultModels) {
      defaultModelsOverride = JSON.parse(dialog.dataset.defaultModels);
    }
  } catch {
    defaultModelsOverride = {};
  }
  const providerMap: Record<string, ProviderMeta> = { ...PROVIDERS };
  try {
    if (dialog.dataset.customProviders) {
      const extras = JSON.parse(dialog.dataset.customProviders) as Array<{
        id: string;
        label: string;
        endpoint: string;
        defaultModel: string;
        models?: string[];
        requiresKey?: boolean;
        keyPlaceholder?: string;
        docsUrl?: string;
      }>;
      for (const p of extras) {
        if (!p?.id || !p.endpoint) continue;
        providerMap[p.id] = {
          id: p.id,
          label: p.label || p.id,
          defaultModel: p.defaultModel || "default",
          models: p.models?.length ? p.models : [p.defaultModel || "default"],
          endpoint: p.endpoint,
          requiresKey: p.requiresKey ?? true,
          keyPlaceholder: p.keyPlaceholder ?? "API key",
          docsUrl: p.docsUrl ?? "",
          showBaseUrl: false,
        };
      }
    }
  } catch {
    // ignore malformed customProviders
  }

  const openButtons = document.querySelectorAll<HTMLButtonElement>("[data-adocs-open-ai]");
  const closeButton = dialog.querySelector<HTMLButtonElement>("[data-adocs-close-ai]");
  const settingsToggle = dialog.querySelector<HTMLButtonElement>("[data-adocs-ai-toggle-settings]");
  const clearChatBtn = dialog.querySelector<HTMLButtonElement>("[data-adocs-ai-clear]");
  const settingsPanel = dialog.querySelector<HTMLElement>("[data-adocs-ai-settings]");
  const providerSelect = dialog.querySelector<HTMLSelectElement>("[data-adocs-ai-provider]");
  const modelInput = dialog.querySelector<HTMLInputElement>("[data-adocs-ai-model]");
  const modelList = dialog.querySelector<HTMLDataListElement>("#adocs-ai-models");
  const keyInput = dialog.querySelector<HTMLInputElement>("[data-adocs-ai-key]");
  const keyToggle = dialog.querySelector<HTMLButtonElement>("[data-adocs-ai-toggle-key]");
  const baseUrlRow = dialog.querySelector<HTMLElement>("[data-adocs-ai-baseurl-row]");
  const baseUrlInput = dialog.querySelector<HTMLInputElement>("[data-adocs-ai-baseurl]");
  const keyHelpLink = dialog.querySelector<HTMLAnchorElement>("[data-adocs-ai-key-link]");
  const clearKeyBtn = dialog.querySelector<HTMLButtonElement>("[data-adocs-ai-clear-key]");
  const saveSettingsBtn = dialog.querySelector<HTMLButtonElement>("[data-adocs-ai-save-settings]");
  const statusPill = dialog.querySelector<HTMLElement>("[data-adocs-ai-status]");
  const messagesEl = dialog.querySelector<HTMLElement>("[data-adocs-ai-messages]");
  const emptyStateEl = dialog.querySelector<HTMLElement>("[data-adocs-ai-empty]");
  const form = dialog.querySelector<HTMLFormElement>("[data-adocs-ai-form]");
  const promptInput = dialog.querySelector<HTMLTextAreaElement>("[data-adocs-ai-input]");
  const sendBtn = dialog.querySelector<HTMLButtonElement>("[data-adocs-ai-send]");
  const stopBtn = dialog.querySelector<HTMLButtonElement>("[data-adocs-ai-stop]");

  let settings: StoredSettings = {
    provider: defaultProvider,
    models: { ...defaultModelsOverride },
    keys: {},
    baseUrls: {},
  };

  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredSettings>;
      settings = {
        provider: parsed.provider && providerMap[parsed.provider] ? parsed.provider : defaultProvider,
        models: { ...defaultModelsOverride, ...(parsed.models ?? {}) },
        keys: parsed.keys ?? {},
        baseUrls: parsed.baseUrls ?? {},
      };
    }
  } catch {
    // ignore storage errors
  }

  const persistSettings = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  };

  let history: ChatMessage[] = [];
  let docsIndex: DocsSearchEntry[] | null = null;
  let llmsTxtCache: string | null = null;
  const mdCache = new Map<string, string>();
  let activeAbort: AbortController | null = null;

  const getCurrentMeta = (): ProviderMeta =>
    providerMap[settings.provider] ?? providerMap.openai;

  const getActiveModel = (id: string): string =>
    settings.models[id] || defaultModelsOverride[id] || providerMap[id]?.defaultModel || "gpt-4o-mini";

  const getActiveEndpoint = (id: string): string =>
    settings.baseUrls[id]?.trim() || providerMap[id]?.endpoint || "";

  const updateStatusPill = () => {
    if (!statusPill) return;
    if (proxyUrl && !settings.keys[settings.provider]) {
      statusPill.textContent = "Proxy ready";
      statusPill.dataset.ready = "true";
      return;
    }
    const meta = getCurrentMeta();
    const hasKey = Boolean(settings.keys[meta.id]?.trim());
    const ready = !meta.requiresKey || hasKey;
    statusPill.textContent = ready
      ? `${meta.label} · ${getActiveModel(meta.id)}`
      : `${meta.label} · Add key`;
    statusPill.dataset.ready = String(ready);
  };

  const syncSettingsForm = () => {
    const meta = getCurrentMeta();
    if (providerSelect) providerSelect.value = meta.id;
    if (modelInput) modelInput.value = getActiveModel(meta.id);
    if (modelList) {
      modelList.innerHTML = meta.models
        .map((m) => `<option value="${escapeHtml(m)}"></option>`)
        .join("");
    }
    if (keyInput) {
      keyInput.value = settings.keys[meta.id] ?? "";
      keyInput.placeholder = meta.keyPlaceholder;
    }
    if (baseUrlRow) baseUrlRow.hidden = !meta.showBaseUrl;
    if (baseUrlInput) baseUrlInput.value = getActiveEndpoint(meta.id);
    if (keyHelpLink) {
      if (meta.docsUrl) {
        keyHelpLink.href = meta.docsUrl;
        keyHelpLink.hidden = false;
      } else {
        keyHelpLink.hidden = true;
      }
    }
    updateStatusPill();
  };

  syncSettingsForm();

  providerSelect?.addEventListener("change", () => {
    const next = providerSelect.value;
    if (!providerMap[next]) return;
    settings.provider = next;
    persistSettings();
    syncSettingsForm();
  });

  saveSettingsBtn?.addEventListener("click", () => {
    const id = settings.provider;
    if (modelInput?.value.trim()) settings.models[id] = modelInput.value.trim();
    if (keyInput) settings.keys[id] = keyInput.value.trim();
    if (baseUrlInput && providerMap[id]?.showBaseUrl) {
      settings.baseUrls[id] = baseUrlInput.value.trim();
    }
    persistSettings();
    updateStatusPill();
    if (settingsPanel) settingsPanel.hidden = true;
    promptInput?.focus();
  });

  clearKeyBtn?.addEventListener("click", () => {
    delete settings.keys[settings.provider];
    if (keyInput) keyInput.value = "";
    persistSettings();
    updateStatusPill();
  });

  keyToggle?.addEventListener("click", () => {
    if (!keyInput) return;
    const showing = keyInput.type === "text";
    keyInput.type = showing ? "password" : "text";
    keyToggle.textContent = showing ? "Show" : "Hide";
  });

  settingsToggle?.addEventListener("click", () => {
    if (!settingsPanel) return;
    settingsPanel.hidden = !settingsPanel.hidden;
    if (!settingsPanel.hidden) syncSettingsForm();
  });

  clearChatBtn?.addEventListener("click", () => {
    activeAbort?.abort();
    history = [];
    if (messagesEl) messagesEl.innerHTML = "";
    if (emptyStateEl) emptyStateEl.hidden = false;
  });

  const openDialog = () => {
    if (dialog.open) return;
    dialog.showModal();
    openButtons.forEach((b) => b.setAttribute("aria-expanded", "true"));
    const meta = getCurrentMeta();
    const needsKey = !proxyUrl && meta.requiresKey && !settings.keys[meta.id]?.trim();
    if (settingsPanel) settingsPanel.hidden = !needsKey;
    if (needsKey) keyInput?.focus();
    else promptInput?.focus();
  };

  const closeDialog = () => {
    if (!dialog.open) return;
    activeAbort?.abort();
    dialog.close();
    openButtons.forEach((b) => b.setAttribute("aria-expanded", "false"));
  };

  openButtons.forEach((b) => b.addEventListener("click", openDialog));
  closeButton?.addEventListener("click", closeDialog);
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

  // Suggested starter questions
  dialog.querySelectorAll<HTMLButtonElement>("[data-adocs-ai-suggest]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = btn.dataset.adocsAiSuggest || btn.textContent?.trim() || "";
      if (!q || !promptInput) return;
      promptInput.value = q;
      form?.requestSubmit();
    });
  });

  const loadContextIndex = async (): Promise<DocsSearchEntry[]> => {
    if (docsIndex) return docsIndex;
    if (!contextEndpoint) return [];
    try {
      const res = await fetch(contextEndpoint);
      if (!res.ok) return [];
      const data = await res.json();
      if (Array.isArray(data)) {
        docsIndex = data as DocsSearchEntry[];
        return docsIndex;
      }
    } catch {
      // ignore fetch errors
    }
    return [];
  };

  const fetchTextCached = async (url: string): Promise<string> => {
    if (!url) return "";
    if (mdCache.has(url)) return mdCache.get(url) ?? "";
    try {
      const res = await fetch(url);
      if (!res.ok) return "";
      const txt = await res.text();
      mdCache.set(url, txt);
      return txt;
    } catch {
      return "";
    }
  };

  const loadLlmsTxt = async (): Promise<string> => {
    if (llmsTxtCache !== null) return llmsTxtCache;
    if (!llmsTxtUrl) {
      llmsTxtCache = "";
      return "";
    }
    llmsTxtCache = (await fetchTextCached(llmsTxtUrl)).slice(0, 4500);
    return llmsTxtCache;
  };

  const gatherGroundedContext = async (question: string) => {
    const pageTitle =
      document.getElementById("adocs-article-title")?.textContent?.trim() ||
      document.title;
    const pagePath = window.location.pathname;

    // Prefer clean LLM-friendly index.md mirror when available (preserves code fences & LaTeX)
    const [currentMd, llmsIndex, entries] = await Promise.all([
      currentMdUrl ? fetchTextCached(currentMdUrl) : Promise.resolve(""),
      loadLlmsTxt(),
      loadContextIndex(),
    ]);

    const currentContent = currentMd
      ? currentMd.slice(0, 6000)
      : (
          document.querySelector<HTMLElement>("article.adocs-prose")?.innerText?.trim() || ""
        )
          .replace(/\s+/g, " ")
          .slice(0, 4000);

    const tokens = question
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 2);

    const scored = entries
      .map((entry) => {
        const hayTitle = entry.title.toLowerCase();
        const hayBody = `${entry.description} ${entry.headings.join(" ")} ${entry.body}`.toLowerCase();
        let score = 0;
        for (const t of tokens) {
          if (hayTitle.includes(t)) score += 6;
          if (hayBody.includes(t)) score += 2;
        }
        return { entry, score };
      })
      .filter((item) => item.score > 0 && item.entry.href !== pagePath)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.entry);

    // Fetch clean index.md mirrors for top matched pages in parallel when readableDocs is active
    const relatedMds = await Promise.all(
      scored.map(async (entry) => {
        if (mdSuffix) {
          const mdPath = entry.href.endsWith("/")
            ? `${entry.href}${mdSuffix}`
            : `${entry.href}/${mdSuffix}`;
          const md = await fetchTextCached(mdPath);
          if (md) return md.slice(0, 2200);
        }
        return `${entry.description}\n${entry.body.slice(0, 1200)}`;
      }),
    );

    const sources = [
      { title: pageTitle, href: pagePath },
      ...scored.map((e) => ({ title: e.title, href: e.href })),
    ];

    const parts = [
      `You are a concise, accurate documentation assistant for ${document.title}.`,
      "Answer strictly using the provided Markdown documentation context when possible, include working code snippets, and cite relevant docs links using Markdown [Title](/path).",
      customSystem,
      llmsIndex ? `\n### Site Directory (llms.txt)\n${llmsIndex}` : "",
      `\n### Current Page (${pagePath})\n${currentContent}`,
    ];

    if (scored.length > 0) {
      parts.push("\n### Related Documentation Pages");
      scored.forEach((e, idx) => {
        parts.push(`\n#### ${e.title} (${e.href})\n${relatedMds[idx]}`);
      });
    }

    return { systemPrompt: parts.filter(Boolean).join("\n"), sources };
  };

  const appendMessageEl = (
    role: "user" | "assistant",
    content: string,
    sources?: Array<{ title: string; href: string }>,
  ) => {
    if (emptyStateEl) emptyStateEl.hidden = true;
    const wrap = document.createElement("div");
    wrap.className = `adocs-ai-msg adocs-ai-msg-${role}`;

    if (role === "assistant" && sources && sources.length > 0) {
      const srcBar = document.createElement("div");
      srcBar.className = "adocs-ai-sources";
      srcBar.innerHTML =
        `<span>Context:</span>` +
        sources
          .map(
            (s) =>
              `<a href="${escapeHtml(s.href)}">${escapeHtml(s.title)}</a>`,
          )
          .join("");
      wrap.append(srcBar);
    }

    const body = document.createElement("div");
    body.className = "adocs-ai-msg-body";
    body.innerHTML =
      role === "user" ? `<p>${escapeHtml(content)}</p>` : renderMarkdownSafe(content);
    wrap.append(body);
    messagesEl?.append(wrap);
    if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;
    return body;
  };

  async function streamOpenAiCompatible(
    url: string,
    apiKey: string,
    model: string,
    systemPrompt: string,
    messages: ChatMessage[],
    extraHeaders: Record<string, string>,
    signal: AbortSignal,
    onDelta: (chunk: string) => void,
  ) {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...extraHeaders,
    };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

    const res = await fetch(url, {
      method: "POST",
      headers,
      signal,
      body: JSON.stringify({
        model,
        stream: true,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      throw new Error(`HTTP ${res.status}: ${errText.slice(0, 260)}`);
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
          const delta = json.choices?.[0]?.delta?.content;
          if (typeof delta === "string") onDelta(delta);
        } catch {
          // ignore partial JSON chunks
        }
      }
    }
  }

  async function streamAnthropic(
    apiKey: string,
    model: string,
    systemPrompt: string,
    messages: ChatMessage[],
    signal: AbortSignal,
    onDelta: (chunk: string) => void,
  ) {
    const res = await fetch(PROVIDERS.anthropic.endpoint, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        stream: true,
        system: systemPrompt,
        messages,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      throw new Error(`Anthropic HTTP ${res.status}: ${errText.slice(0, 260)}`);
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
        try {
          const json = JSON.parse(line.slice(5).trim());
          if (json.type === "content_block_delta" && json.delta?.text) {
            onDelta(json.delta.text);
          }
        } catch {
          // ignore non-delta events
        }
      }
    }
  }

  async function streamGemini(
    apiKey: string,
    model: string,
    systemPrompt: string,
    messages: ChatMessage[],
    signal: AbortSignal,
    onDelta: (chunk: string) => void,
  ) {
    const url = `${PROVIDERS.gemini.endpoint}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 260)}`);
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
        try {
          const json = JSON.parse(line.slice(5).trim());
          const parts = json.candidates?.[0]?.content?.parts;
          if (Array.isArray(parts)) {
            for (const part of parts) {
              if (typeof part.text === "string") onDelta(part.text);
            }
          }
        } catch {
          // ignore partial chunks
        }
      }
    }
  }

  const setStreaming = (busy: boolean) => {
    if (sendBtn) sendBtn.hidden = busy;
    if (stopBtn) stopBtn.hidden = !busy;
    if (promptInput) promptInput.disabled = busy;
  };

  stopBtn?.addEventListener("click", () => {
    activeAbort?.abort();
  });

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

    const meta = getCurrentMeta();
    const apiKey = settings.keys[meta.id]?.trim() || "";
    const useProxy = Boolean(proxyUrl && !apiKey);

    if (!useProxy && meta.requiresKey && !apiKey) {
      if (settingsPanel) settingsPanel.hidden = false;
      keyInput?.focus();
      return;
    }

    if (promptInput) promptInput.value = "";
    appendMessageEl("user", question);
    history.push({ role: "user", content: question });

    const { systemPrompt, sources } = await gatherGroundedContext(question);
    const assistantBody = appendMessageEl("assistant", "Thinking…", sources);
    let accumulated = "";

    const abort = new AbortController();
    activeAbort = abort;
    setStreaming(true);

    const onDelta = (chunk: string) => {
      accumulated += chunk;
      assistantBody.innerHTML = renderMarkdownSafe(accumulated);
      if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;
    };

    try {
      const model = getActiveModel(meta.id);
      if (useProxy) {
        await streamOpenAiCompatible(
          proxyUrl,
          "",
          model,
          systemPrompt,
          history,
          {},
          abort.signal,
          onDelta,
        );
      } else if (meta.id === "anthropic") {
        await streamAnthropic(apiKey, model, systemPrompt, history, abort.signal, onDelta);
      } else if (meta.id === "gemini") {
        await streamGemini(apiKey, model, systemPrompt, history, abort.signal, onDelta);
      } else {
        const extra: Record<string, string> =
          meta.id === "openrouter"
            ? {
                "HTTP-Referer": window.location.origin,
                "X-Title": document.title,
              }
            : {};
        await streamOpenAiCompatible(
          getActiveEndpoint(meta.id),
          apiKey,
          model,
          systemPrompt,
          history,
          extra,
          abort.signal,
          onDelta,
        );
      }

      if (accumulated) {
        history.push({ role: "assistant", content: accumulated });
      } else {
        assistantBody.innerHTML = `<p class="adocs-ai-error">No response received from provider.</p>`;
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
