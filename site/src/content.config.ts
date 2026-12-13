import { defineCollection, z } from "astro:content";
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
      locale: z.string().optional(),
    }),
  }),
};
