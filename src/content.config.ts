import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Ink sketches available for a field entry (see src/components/journal/InkSketch.astro). */
export const SKETCHES = ['fern', 'mushrooms', 'lake', 'oak', 'clouds', 'pinecone', 'guitar', 'paw', 'basket', 'trailcam', 'stall', 'register', 'oath'] as const;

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
    /** Public repository. Leave out for private code and set repoNote instead. */
    repo: z.string().url().optional(),
    /** Shown instead of the GitHub button when the code isn't public. */
    repoNote: z.string().optional(),
    /** e.g. "In progress" or "Finished". */
    status: z.string().optional(),
    demo: z.string().url().optional(),
    /** Text on the demo button. Defaults to "Live demo". */
    demoLabel: z.string().optional(),
    /** Project logo, shown as a sticker on the media frame. Path under /public. */
    logo: z.object({ src: z.string(), alt: z.string() }).optional(),
    sketch: z.enum(SKETCHES),
    /** Caption under the sketch, e.g. "fig. 2: clouds, for a weather app". */
    caption: z.string(),
    /** Short handwritten note in the margin: why this one matters to you. */
    marginNote: z.string(),
    /** Path under /public (e.g. "/screenshots/app.png") or a full image URL. */
    screenshot: z.string().optional(),
    screenshotAlt: z.string().optional(),
    /** Slides for the taped media frame (used instead of screenshot):
     *  a demo video, or a row of screenshots. Paths under /public. */
    media: z
      .array(
        z.union([
          z.object({ video: z.string(), alt: z.string(), caption: z.string().optional() }),
          z.object({ youtube: z.string(), alt: z.string(), caption: z.string().optional() }),
          z.object({
            images: z.array(z.object({ src: z.string(), alt: z.string() })).min(1),
            caption: z.string().optional(),
          }),
        ]),
      )
      .optional(),
  }),
});

export const collections = { projects };
