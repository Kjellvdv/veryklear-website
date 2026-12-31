// Which pages get a share image, and what it says. The image for a page at
// /some/path is /og/some/path.png (the home page is /og/home.png); Base.astro
// links it. Titles come from the copy files, so they follow copy edits.
import { casePath, getCases } from '../lib/cases.js';
import { getCopy } from '../lib/copy.js';
import { getArticles, PILLARS, PILLAR_SLUG } from '../lib/articles.js';

const plain = (html = '') => html.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export const ogPath = (pathname) => {
  const p = pathname.replace(/\/$/, '');
  return `/og/${p === '' ? 'home' : p.slice(1)}.png`;
};

export async function ogPages() {
  const home = await getCopy('home');
  const homeEn = await getCopy('en/home');
  const partners = await getCopy('partners');
  const contact = await getCopy('contact');
  const contactEn = await getCopy('en/contact');
  const artikels = await getCopy('artikels');
  const privacy = await getCopy('privacy');
  const notFound = await getCopy('404');
  const booking = await getCopy('kennismaking');
  const bookingEn = await getCopy('en/intro-call');
  const workshop = await getCopy('ai-marketing-workshop');

  const pages = [
    { path: '/', title: plain(home.hero.title_html), label: "Contentmarketing voor ambitieuze kmo's" },
    { path: '/en', title: plain(homeEn.hero.title_html), label: 'B2B content marketing' },
    { path: '/partners', title: plain(partners.hero.title_html), label: 'Partners' },
    { path: '/contact', title: contact.form.title, label: 'Contact' },
    { path: '/en/contact', title: contactEn.form.title, label: 'Contact' },
    { path: '/kennismaking', title: booking.intro.title, label: 'Kennismaking' },
    { path: '/en/intro-call', title: bookingEn.intro.title, label: 'Intro call' },
    { path: '/ai-marketing-workshop', title: plain(workshop.hero.title_html), label: 'AI-marketingworkshop' },
    { path: '/artikels', title: artikels.overview.title, label: 'Eén idee per artikel' },
    { path: '/privacy', title: privacy.hero.title, label: 'Privacy' },
    { path: '/404', title: notFound.title, label: '404' },
  ];
  // The service pages, in both languages (ServicePage.astro).
  for (const name of ['in-house', 'sprint', 'studio', 'en/in-house', 'en/sprint', 'en/studio']) {
    const { hero } = await getCopy(name);
    pages.push({ path: `/${name}`, title: plain(hero.title_html), label: hero.label });
  }
  for (const name of PILLARS) {
    pages.push({ path: `/artikels/${PILLAR_SLUG[name]}`, title: `Artikels over ${name.split(' ').map((w) => (w === w.toUpperCase() ? w : w.toLowerCase())).join(' ')}`, label: 'Artikels' });
  }
  for (const entry of await getCases()) {
    pages.push({ path: casePath(entry), title: entry.data.title, label: `${entry.data.lang === 'en' ? 'Case study' : 'Case'} · ${entry.data.client}` });
  }
  for (const post of await getArticles()) {
    pages.push({ path: `/artikels/${PILLAR_SLUG[post.data.category]}/${post.id}`, title: post.data.title, label: `Artikel · ${post.data.category}` });
  }
  return pages;
}
