import { getCollection } from 'astro:content';

export const PILLARS = ['Positionering', 'Marketingstrategie', 'AI implementeren'];

// The artikel categories, in URLs: /artikels/<slug>. Until 2026-12-23 each also had a
// service page at /<slug>, now in archive/2026-12-diensten/.
export const PILLAR_SLUG = {
  Positionering: 'positionering',
  'Marketingstrategie': 'marketing-strategie',
  'AI implementeren': 'ai',
};

export const pillarForSlug = (slug) => PILLARS.find((p) => PILLAR_SLUG[p] === slug);

// Lower-case a pillar name mid-sentence, keeping acronyms: "AI implementeren" -> "AI implementeren".
export const pillarLower = (name) => name.split(' ').map((w) => (w === w.toUpperCase() ? w : w.toLowerCase())).join(' ');

// Artikels live under /artikels/<pillar>/<slug>; the pillar's artikel list is
// /artikels/<pillar>. 
export const articleUrl = (post) => `/artikels/${PILLAR_SLUG[post.data.category]}/${post.id}`;
export const pillarArticlesUrl = (name) => `/artikels/${PILLAR_SLUG[name]}`;

export async function getArticles() {
  const posts = await getCollection('artikels', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.published_at.getTime() - a.data.published_at.getTime());
}

export function readingMinutes(body = '') {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(date, month = 'short') {
  return date.toLocaleDateString('nl-BE', { day: 'numeric', month, year: 'numeric' });
}
