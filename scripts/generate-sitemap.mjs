import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, '..');
const outputDir = path.join(projectDir, 'dist');
const siteUrl = (process.env.VITE_SITE_URL || 'https://rindra-leon.vercel.app').replace(/\/+$/, '');
const publicRoutes = [
  { path: '/', priority: '1.0' },
  { path: '/projets', priority: '0.8' },
];

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function validDate(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

function getApiBase() {
  const sitemapApiUrl = process.env.SITEMAP_API_URL?.trim();
  if (sitemapApiUrl && !/^https?:\/\//i.test(sitemapApiUrl)) {
    throw new Error('SITEMAP_API_URL must be an absolute HTTP(S) URL.');
  }
  const configured = sitemapApiUrl || process.env.VITE_API_BASE_URL || process.env.VITE_API_URL;
  if (!configured || !/^https?:\/\//i.test(configured.trim())) return undefined;

  const url = new URL(configured.trim().replace(/\/+$/, ''));
  if (!/\/api\/v1$/i.test(url.pathname)) {
    url.pathname = `${url.pathname.replace(/\/+$/, '')}/api/v1`;
  }
  return url.toString().replace(/\/+$/, '');
}

async function fetchPublishedProjects() {
  const apiBase = getApiBase();
  if (!apiBase) {
    console.warn('Sitemap: no absolute public API URL configured; project URLs are omitted.');
    return [];
  }

  const projects = [];
  let page = 1;
  let totalPages = 1;

  do {
    const url = new URL(`${apiBase}/projects`);
    url.searchParams.set('limit', '100');
    url.searchParams.set('page', String(page));

    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) {
      throw new Error(`Public projects API returned HTTP ${response.status}`);
    }

    const payload = await response.json();
    if (!Array.isArray(payload?.data)) {
      throw new Error('Public projects API returned an unexpected response.');
    }

    projects.push(...payload.data);
    totalPages = Math.max(1, Number(payload.meta?.totalPages) || 1);
    page += 1;
  } while (page <= totalPages);

  return projects.filter(
    (project) =>
      typeof project?.slug === 'string' &&
      project.slug.trim().length > 0 &&
      (!project.status || project.status === 'PUBLISHED'),
  );
}

function sitemapEntry(url, priority, lastModified) {
  const lastmod = lastModified ? `\n    <lastmod>${escapeXml(lastModified)}</lastmod>` : '';
  return `  <url>\n    <loc>${escapeXml(url)}</loc>${lastmod}\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

async function main() {
  const parsedSiteUrl = new URL(siteUrl);
  if (!['http:', 'https:'].includes(parsedSiteUrl.protocol)) {
    throw new Error('VITE_SITE_URL must be an absolute HTTP(S) URL.');
  }

  const apiBase = getApiBase();
  let projects = [];
  if (apiBase) {
    projects = await fetchPublishedProjects();
  } else {
    console.warn('Sitemap: no absolute public API URL configured; project URLs are omitted.');
  }

  const entries = publicRoutes.map(({ path: route, priority }) =>
    sitemapEntry(new URL(route, `${siteUrl}/`).toString(), priority),
  );
  for (const project of projects) {
    const lastModified = validDate(project.updatedAt) || validDate(project.publishedAt);
    entries.push(
      sitemapEntry(
        new URL(`/projets/${encodeURIComponent(project.slug)}`, `${siteUrl}/`).toString(),
        '0.6',
        lastModified,
      ),
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, 'sitemap.xml'), xml, 'utf8');
  await writeFile(
    path.join(outputDir, 'robots.txt'),
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /back-office\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
    'utf8',
  );
  console.log(`Sitemap generated with ${entries.length} public URL(s).`);
}

await main();
