// @ts-check
import { defineConfig } from 'astro/config';

// User site repo (JadenMayoff.github.io) → served from the domain root, no base path.
export default defineConfig({
  site: 'https://jadenmayoff.github.io',
  devToolbar: { enabled: false },
});
