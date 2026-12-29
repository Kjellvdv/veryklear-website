import { getCollection } from 'astro:content';

// Case studies live in src/content/cases/<lang>/<case>.md, so an entry id is 'nl/zygo'.
// draft: true takes a case out of the build and leaves the file.
export const getCases = (lang) => getCollection('cases', (c) => !c.data.draft && (!lang || c.data.lang === lang));

export const caseSlug = (entry) => entry.id.split('/').pop();

export const casePath = (entry) => `${entry.data.lang === 'en' ? '/en/case-studies' : '/cases'}/${caseSlug(entry)}`;
