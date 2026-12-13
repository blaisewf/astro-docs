/** Accessible high-contrast dark Shiki theme for code & command blocks. */
export const codeTheme = {
  name: "astro-docs-dark",
  type: "dark" as const,
  colors: {
    "editor.background": "#0e0e12",
    "editor.foreground": "#e7e5e4",
  },
  tokenColors: [
    { scope: ["comment"], settings: { foreground: "#a1a1aa" } },
    { scope: ["keyword", "storage"], settings: { foreground: "#c4b5fd" } },
    { scope: ["string"], settings: { foreground: "#93c5fd" } },
    {
      scope: ["constant.numeric", "constant.language"],
      settings: { foreground: "#fcd34d" },
    },
    {
      scope: ["entity.name.function", "support.function"],
      settings: { foreground: "#86efac" },
    },
  ],
};
