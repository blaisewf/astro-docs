export interface ReadableDocsOptions {
  /** Absolute path to the built Astro `dist/` directory. */
  distDir: string;
  /** Heading for llms.txt (e.g. "Acme Documentation"). */
  siteTitle: string;
  /** Short blockquote summary in llms.txt. */
  summary?: string;
  /** Additional guidance paragraph in llms.txt. */
  notes?: string;
  /** Base path to filter docs under when embedded in a larger site (default: "/"). */
  basePath?: string;
  /** Output filename for llms.txt (default: "llms.txt"). */
  llmsFilename?: string;
  /** Output filename for combined Markdown (default: "llms-full.txt"). */
  llmsFullFilename?: string;
}

export interface ReadableDocsResult {
  count: number;
  documents: Array<{
    title: string;
    description: string;
    canonical: string;
    url: string;
    markdown: string;
  }>;
  llmsPath: string;
  llmsFullPath: string;
}

export function generateReadableDocs(
  options: ReadableDocsOptions,
): Promise<ReadableDocsResult>;
