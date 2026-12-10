import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Ink sketches available for a field entry (see src/components/journal/InkSketch.astro). */
export const SKETCHES = ['fern', 'mushrooms', 'lake', 'oak', 'clouds', 'pinecone', 'guitar', 'paw'] as const;

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    /** Position in the journal (1 = first entry). */
    order: z.number(),
    /** When it was "logged", shown as written, e.g. "March 2026". */
    date: z.string(),
    /** Where it came from: school, personal, hackathon… */
    context: z.string(),
    stack: z.array(z.string()),
    repo: z.string().url(),
    demo: z.string().url().optional(),
    sketch: z.enum(SKETCHES),
    /** Caption under the sketch, e.g. "fig. 2: clouds, for a weather app". */
    caption: z.string(),
    /** Short handwritten note in the margin: why this one matters to you. */
    marginNote: z.string(),
    /** Path under /public, e.g. "/screenshots/weather.png". */
    screenshot: z.string().optional(),
  }),
});

export const collections = { projects };
