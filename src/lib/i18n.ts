import type {
  DocEntryLike,
  DocsConfig,
  DocsLocaleConfig,
  DocsUiStrings,
} from "./types";
import { normalizeBasePath, normalizePath } from "./types";

export const DEFAULT_UI_STRINGS: DocsUiStrings = {
  skipToContent: "Skip to content",
  searchLabel: "Search docs…",
  searchPlaceholder: "Search documentation…",
  searchEmpty: "Type to search guides, concepts, and reference.",
  searchNoResults: "No matching documentation pages found.",
  browseDocs: "Browse docs",
  navigationTitle: "Documentation",
  onThisPage: "On this page",
  previous: "Previous",
  next: "Next",
  copyMarkdown: "Copy Markdown",
  copiedMarkdown: "Copied",
  readAsMarkdown: "Read as Markdown",
  editOnGithub: "Edit this page on GitHub",
  languageLabel: "Language",
  askAi: "Ask AI",
  aiTitle: "Docs AI Assistant",
  aiPlaceholder: "Ask a question about these docs…",
  aiSettings: "Provider & Key",
  aiPrivacyNote: "API keys are stored locally in your browser and sent directly to your chosen provider.",
};

const LOCALE_PACKS: Record<string, Partial<DocsUiStrings>> = {
  en: DEFAULT_UI_STRINGS,
  es: {
    skipToContent: "Saltar al contenido",
    searchLabel: "Buscar…",
    searchPlaceholder: "Buscar en la documentación…",
    searchEmpty: "Escribe para buscar guías, conceptos y referencia.",
    searchNoResults: "No se encontraron páginas coincidentes.",
    browseDocs: "Explorar docs",
    navigationTitle: "Documentación",
    onThisPage: "En esta página",
    previous: "Anterior",
    next: "Siguiente",
    copyMarkdown: "Copiar Markdown",
    copiedMarkdown: "Copiado",
    readAsMarkdown: "Ver como Markdown",
    editOnGithub: "Editar esta página en GitHub",
    languageLabel: "Idioma",
    askAi: "Preguntar a IA",
    aiTitle: "Asistente IA",
    aiPlaceholder: "Pregunta sobre esta documentación…",
    aiSettings: "Proveedor y clave",
    aiPrivacyNote: "Tu clave API se guarda solo en tu navegador y se envía directamente al proveedor elegido.",
  },
  ca: {
    skipToContent: "Salta al contingut",
    searchLabel: "Cercar…",
    searchPlaceholder: "Cerca a la documentació…",
    searchEmpty: "Escriu per cercar guies, conceptes i referència.",
    searchNoResults: "No s'han trobat pàgines coincidents.",
    browseDocs: "Explora docs",
    navigationTitle: "Documentació",
    onThisPage: "En aquesta pàgina",
    previous: "Anterior",
    next: "Següent",
    copyMarkdown: "Copiar Markdown",
    copiedMarkdown: "Copiat",
    readAsMarkdown: "Llegir com a Markdown",
    editOnGithub: "Edita aquesta pàgina a GitHub",
    languageLabel: "Idioma",
    askAi: "Pregunta a la IA",
    aiTitle: "Assistent IA",
    aiPlaceholder: "Pregunta sobre aquesta documentació…",
    aiSettings: "Proveïdor i clau",
    aiPrivacyNote: "La teva clau API es guarda només al navegador i s'envia directament al proveïdor triat.",
  },
  fr: {
    skipToContent: "Aller au contenu",
    searchLabel: "Rechercher…",
    searchPlaceholder: "Rechercher dans la documentation…",
    searchEmpty: "Tapez pour rechercher guides, concepts et références.",
    searchNoResults: "Aucune page correspondante trouvée.",
    browseDocs: "Parcourir",
    navigationTitle: "Documentation",
    onThisPage: "Sur cette page",
    previous: "Précédent",
    next: "Suivant",
    copyMarkdown: "Copier Markdown",
    copiedMarkdown: "Copié",
    readAsMarkdown: "Lire en Markdown",
    editOnGithub: "Modifier sur GitHub",
    languageLabel: "Langue",
    askAi: "Demander à l'IA",
    aiTitle: "Assistant IA",
    aiPlaceholder: "Posez une question sur la documentation…",
    aiSettings: "Fournisseur & clé",
    aiPrivacyNote: "Votre clé API reste dans votre navigateur et est envoyée directement au fournisseur choisi.",
  },
  de: {
    skipToContent: "Zum Inhalt springen",
    searchLabel: "Suchen…",
    searchPlaceholder: "Dokumentation durchsuchen…",
    searchEmpty: "Tippen, um Anleitungen und Referenzen zu durchsuchen.",
    searchNoResults: "Keine passenden Seiten gefunden.",
    browseDocs: "Dokumentation",
    navigationTitle: "Dokumentation",
    onThisPage: "Auf dieser Seite",
    previous: "Zurück",
    next: "Weiter",
    copyMarkdown: "Markdown kopieren",
    copiedMarkdown: "Kopiert",
    readAsMarkdown: "Als Markdown lesen",
    editOnGithub: "Auf GitHub bearbeiten",
    languageLabel: "Sprache",
    askAi: "KI fragen",
    aiTitle: "KI-Assistent",
    aiPlaceholder: "Frage zur Dokumentation stellen…",
    aiSettings: "Anbieter & Schlüssel",
    aiPrivacyNote: "API-Schlüssel bleiben lokal im Browser und werden direkt an den gewählten Anbieter gesendet.",
  },
  pt: {
    skipToContent: "Pular para o conteúdo",
    searchLabel: "Buscar…",
    searchPlaceholder: "Buscar na documentação…",
    searchEmpty: "Digite para pesquisar guias, conceitos e referência.",
    searchNoResults: "Nenhuma página correspondente encontrada.",
    browseDocs: "Explorar docs",
    navigationTitle: "Documentação",
    onThisPage: "Nesta página",
    previous: "Anterior",
    next: "Próximo",
    copyMarkdown: "Copiar Markdown",
    copiedMarkdown: "Copiado",
    readAsMarkdown: "Ler em Markdown",
    editOnGithub: "Editar no GitHub",
    languageLabel: "Idioma",
    askAi: "Perguntar à IA",
    aiTitle: "Assistente IA",
    aiPlaceholder: "Pergunte sobre esta documentação…",
    aiSettings: "Provedor e chave",
    aiPrivacyNote: "Sua chave de API fica salva apenas no navegador e é enviada diretamente ao provedor escolhido.",
  },
  ja: {
    skipToContent: "本文へスキップ",
    searchLabel: "検索…",
    searchPlaceholder: "ドキュメントを検索…",
    searchEmpty: "キーワードを入力してガイドやリファレンスを検索します。",
    searchNoResults: "一致するページが見つかりませんでした。",
    browseDocs: "メニュー",
    navigationTitle: "ドキュメント",
    onThisPage: "このページの内容",
    previous: "前へ",
    next: "次へ",
    copyMarkdown: "Markdownをコピー",
    copiedMarkdown: "コピー済み",
    readAsMarkdown: "Markdownで表示",
    editOnGithub: "GitHubで編集",
    languageLabel: "言語",
    askAi: "AIに質問",
    aiTitle: "AIアシスタント",
    aiPlaceholder: "ドキュメントについて質問する…",
    aiSettings: "プロバイダー設定",
    aiPrivacyNote: "APIキーはブラウザ内にのみ保存され、選択したプロバイダーに直接送信されます。",
  },
  zh: {
    skipToContent: "跳至正文",
    searchLabel: "搜索…",
    searchPlaceholder: "搜索文档…",
    searchEmpty: "输入关键词以搜索指南、概念和参考文档。",
    searchNoResults: "未找到匹配的文档页面。",
    browseDocs: "浏览文档",
    navigationTitle: "文档目录",
    onThisPage: "本页目录",
    previous: "上一页",
    next: "下一页",
    copyMarkdown: "复制 Markdown",
    copiedMarkdown: "已复制",
    readAsMarkdown: "以 Markdown 阅读",
    editOnGithub: "在 GitHub 上编辑",
    languageLabel: "语言",
    askAi: "询问 AI",
    aiTitle: "文档 AI 助手",
    aiPlaceholder: "输入关于此文档的问题…",
    aiSettings: "模型与密钥",
    aiPrivacyNote: "API 密钥仅保存在您的浏览器本地，直接发送至您选择的服务商。",
  },
};

export function getUiStrings(
  locale = "en",
  overrides?: Partial<DocsUiStrings>,
): DocsUiStrings {
  const short = locale.toLowerCase().split("-")[0];
  const basePack = LOCALE_PACKS[locale.toLowerCase()] ?? LOCALE_PACKS[short] ?? DEFAULT_UI_STRINGS;
  return {
    ...DEFAULT_UI_STRINGS,
    ...basePack,
    ...(overrides ?? {}),
  };
}

export function getLocalePrefix(
  locale: DocsLocaleConfig,
  config: DocsConfig,
): string {
  if (locale.pathPrefix !== undefined) {
    return locale.pathPrefix === "/" ? "" : normalizeBasePath(locale.pathPrefix);
  }
  const defaultLocale = config.i18n?.defaultLocale ?? config.lang ?? "en";
  const prefixDefault = config.i18n?.prefixDefaultLocale ?? false;
  if (locale.code === defaultLocale && !prefixDefault) return "";
  return `/${locale.code}`;
}

export function getLocaleConfig(
  config: DocsConfig,
  localeCode?: string,
): DocsLocaleConfig | undefined {
  if (!config.i18n?.locales?.length) return undefined;
  const target = localeCode ?? config.i18n.defaultLocale;
  return (
    config.i18n.locales.find((l) => l.code === target) ??
    config.i18n.locales.find((l) => l.code === config.i18n?.defaultLocale) ??
    config.i18n.locales[0]
  );
}

/**
 * Strips the base path and current locale prefix from a doc route, returning the
 * locale-independent relative path (e.g. `"/installation/"` or `"/"`).
 */
export function stripLocaleFromPath(
  currentPath: string,
  config: DocsConfig,
  activeLocale?: string,
): string {
  const base = normalizeBasePath(config.basePath ?? "/docs");
  let rel = normalizePath(currentPath);
  if (base && rel.startsWith(`${base}/`)) {
    rel = rel.slice(base.length);
  } else if (base && rel === `${base}/`) {
    rel = "/";
  }

  const locale = getLocaleConfig(config, activeLocale);
  if (locale) {
    const prefix = getLocalePrefix(locale, config);
    if (prefix && (rel === `${prefix}/` || rel.startsWith(`${prefix}/`))) {
      rel = rel.slice(prefix.length) || "/";
    }
  }
  return normalizePath(rel);
}

/**
 * Resolves the equivalent URL for `targetLocale` given the current page path.
 * Honors explicit `alternateUrls[targetLocale]` overrides when provided.
 */
export function resolveLocaleHref(
  currentPath: string,
  targetLocaleCode: string,
  config: DocsConfig,
  activeLocale?: string,
  alternateUrls?: Record<string, string>,
): string {
  if (alternateUrls?.[targetLocaleCode]) {
    return alternateUrls[targetLocaleCode];
  }
  const base = normalizeBasePath(config.basePath ?? "/docs");
  const targetLocale = getLocaleConfig(config, targetLocaleCode);
  const targetPrefix = targetLocale ? getLocalePrefix(targetLocale, config) : "";
  const rel = stripLocaleFromPath(currentPath, config, activeLocale);
  const fullPrefix = `${base}${targetPrefix}`;
  if (rel === "/") {
    return fullPrefix ? `${fullPrefix}/` : "/";
  }
  return `${fullPrefix}${rel}`;
}

export function getAlternateLocaleLinks(
  currentPath: string,
  config: DocsConfig,
  siteUrl?: string,
  activeLocale?: string,
  alternateUrls?: Record<string, string>,
): Array<{ hreflang: string; href: string }> {
  if (!config.i18n?.locales?.length || !siteUrl) return [];
  const links = config.i18n.locales.map((locale) => {
    const path = resolveLocaleHref(
      currentPath,
      locale.code,
      config,
      activeLocale,
      alternateUrls,
    );
    return {
      hreflang: locale.code,
      href: new URL(path, siteUrl).href,
    };
  });
  const defaultHref = resolveLocaleHref(
    currentPath,
    config.i18n.defaultLocale,
    config,
    activeLocale,
    alternateUrls,
  );
  links.push({
    hreflang: "x-default",
    href: new URL(defaultHref, siteUrl).href,
  });
  return links;
}

/**
 * Filter a Content Collection by locale folder convention:
 * - Default locale entries live at root (e.g. `installation`, `components/tabs`),
 *   excluding subfolders matching other configured locale codes (`es/...`, `fr/...`).
 * - Non-default locale entries live under `<locale>/...` (e.g. `es/installation`)
 *   OR declare `data.locale === locale`.
 */
export function filterEntriesByLocale<T extends DocEntryLike>(
  entries: T[],
  locale: string,
  allLocales: string[],
  defaultLocale = "en",
): T[] {
  const nonDefaultPrefixes = allLocales
    .filter((code) => code !== defaultLocale)
    .map((code) => `${code}/`);

  if (locale === defaultLocale) {
    return entries.filter((entry) => {
      if (entry.data.locale) return entry.data.locale === defaultLocale;
      return !nonDefaultPrefixes.some(
        (prefix) => entry.id.startsWith(prefix) || entry.id === prefix.slice(0, -1),
      );
    });
  }

  const prefix = `${locale}/`;
  return entries.filter((entry) => {
    if (entry.data.locale) return entry.data.locale === locale;
    return entry.id.startsWith(prefix) || entry.id === locale;
  });
}
