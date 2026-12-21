import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SITE_DIR = path.resolve(process.env.SITE_DIR ?? '../agarnung.github.io');
const OUT = path.resolve(process.env.OUT ?? 'src/sites/portfolio/content.json');
const ORIGIN = (process.env.ORIGIN ?? 'https://agarnung.github.io').replace(/\/$/, '');

const PAGE_TAGS = {
  about: ['sobre mí', 'about', 'alejandro', 'quién', 'diseñó', 'autor'],
  publications: ['publicaciones', 'papers', 'investigación'],
  music: ['música', 'audio'],
  demos: ['demos', 'visualización'],
};

const SKIP_PAGES = new Set(['404', 'blog', 'projects', 'search', 'tags', 'calendar', 'index', 'demos']);
const SKIP_PAGE_PREFIXES = ['legal/'];

function frontMatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: raw };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!field) continue;
    data[field[1]] = value(field[2]);
  }
  return { data, body: raw.slice(match[0].length) };
}

function value(text) {
  const raw = text.trim();
  if (raw.startsWith('[') && raw.endsWith(']')) {
    return raw.slice(1, -1).split(',').map((item) => clean(item)).filter(Boolean);
  }
  return clean(raw);
}

function clean(text) {
  return String(text).trim().replace(/^["']|["']$/g, '').trim();
}

function plain(body, limit = 600) {
  const text = body
    .replace(/\{%[\s\S]*?%\}/g, ' ')
    .replace(/\{\{[\s\S]*?\}\}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.slice(0, limit);
}

async function files(dir, extension) {
  try {
    return (await readdir(dir)).filter((name) => name.endsWith(extension)).sort();
  } catch {
    return [];
  }
}

const documents = [];

for (const file of await files(path.join(SITE_DIR, '_projects'), '.md')) {
  const { data, body } = frontMatter(await readFile(path.join(SITE_DIR, '_projects', file), 'utf8'));
  const slug = file.replace(/\.md$/, '');
  const title = String(data.name ?? slug);
  const description = String(data.description ?? '');
  documents.push({
    id: `project-${slug}`,
    title,
    url: `${ORIGIN}/projects/${slug}.html`,
    text: description || plain(body),
    tags: ['proyecto', ...(Array.isArray(data.tools) ? data.tools : []), ...(Array.isArray(data.tags) ? data.tags : [])],
  });
}

for (const file of await files(path.join(SITE_DIR, 'pages'), '.md')) {
  const slug = file.replace(/\.md$/, '');
  if (SKIP_PAGES.has(slug) || SKIP_PAGE_PREFIXES.some((prefix) => slug.startsWith(prefix))) continue;
  const { data, body } = frontMatter(await readFile(path.join(SITE_DIR, 'pages', file), 'utf8'));
  const title = String(data.title ?? slug);
  documents.push({
    id: `page-${slug}`,
    title,
    url: `${ORIGIN}${String(data.permalink ?? `/${slug}/`)}`,
    text: plain(body),
    tags: PAGE_TAGS[slug] ?? [title.toLowerCase()],
  });
}

for (const file of await files(path.join(SITE_DIR, '_posts'), '.md')) {
  const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
  const { data, body } = frontMatter(await readFile(path.join(SITE_DIR, '_posts', file), 'utf8'));
  documents.push({
    id: `post-${slug}`,
    title: String(data.title ?? slug),
    url: `${ORIGIN}/blog/${slug}.html`,
    text: String(data.description ?? '') || plain(body),
    tags: ['blog', ...(Array.isArray(data.tags) ? data.tags : [])],
  });
}

const output = {
  site: 'portfolio',
  origin: ORIGIN,
  generatedAt: new Date().toISOString().slice(0, 10),
  documents,
};

await writeFile(OUT, JSON.stringify(output, null, 2) + '\n');
console.log(`Generado ${OUT} con ${documents.length} documentos desde ${SITE_DIR}`);
