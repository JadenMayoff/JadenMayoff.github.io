import { getCollection } from 'astro:content';
import { beyond } from '../data/journal';

/** Projects in journal order. */
export async function getProjects() {
  return (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
}

/** Number of journal spreads: About + one per project + Beyond code pages. */
export async function journalSize() {
  return 1 + (await getProjects()).length + beyond.length;
}
