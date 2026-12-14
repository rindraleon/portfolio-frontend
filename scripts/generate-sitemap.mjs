import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, '..');
const distDir = path.join(projectDir, 'dist');
const siteUrl = (process.env.VITE_SITE_URL || 'https://rindra-leon.vercel.app').replace(/\/+$/, '');
const siteName = 'Rindra Léon';
const defaultOgImage = `${siteUrl}/images/profile.webp`;
const publicRoutes = [
  {
    path: '/',
    priority: '1.0',
    title: `${siteName} — Développeur Frontend & Full-stack | Portfolio`,
    description:
      'Portfolio de Rindra Léon, développeur frontend et full-stack basé à Madagascar. Applications web et mobiles modernes en TypeScript, React, NestJS et Flutter.',
  },
  {
    path: '/projets',
    priority: '0.8',
    title: `Tous les projets | ${siteName}`,
    description:
      'Catalogue complet des réalisations web, mobile, full-stack et architecture logicielle de Rindra Léon.',
  },
];

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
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

    let response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    } catch (error) {
      const reason = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      console.warn(`Sitemap: projects API request failed; continuing with static routes only. ${reason}`);
      return [];
    }

    if (!response.ok) {
      console.warn(
        `Sitemap: projects API returned HTTP ${response.status}; continuing with static routes only.`,
      );
      return [];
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

function upsertTag(html, pattern, replacement, fallbackPattern = '</head>') {
  if (pattern.test(html)) return html.replace(pattern, replacement);
  return html.replace(fallbackPattern, `    ${replacement}\n  ${fallbackPattern}`);
}

function applySeo(html, seo) {
  const title = escapeHtml(seo.title);
  const description = escapeHtml(seo.description);
  const canonical = escapeHtml(seo.canonical);
  const ogImage = escapeHtml(seo.ogImage || defaultOgImage);
  const ogType = escapeHtml(seo.ogType || 'website');
  const robots = escapeHtml(seo.robots || 'index, follow');
  const locale = escapeHtml(seo.locale || 'fr_FR');

  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  out = upsertTag(out, /<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${description}" />`);
  out = upsertTag(out, /<meta\s+name="robots"[^>]*>/i, `<meta name="robots" content="${robots}" />`);
  out = upsertTag(out, /<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${canonical}" />`);
  out = upsertTag(out, /<meta\s+property="og:type"[^>]*>/i, `<meta property="og:type" content="${ogType}" />`);
  out = upsertTag(out, /<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${canonical}" />`);
  out = upsertTag(out, /<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${title}" />`);
  out = upsertTag(out, /<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${description}" />`);
  out = upsertTag(out, /<meta\s+property="og:image"[^>]*>/i, `<meta property="og:image" content="${ogImage}" />`);
  out = upsertTag(out, /<meta\s+property="og:image:secure_url"[^>]*>/i, `<meta property="og:image:secure_url" content="${ogImage}" />`);
  out = upsertTag(out, /<meta\s+property="og:locale"[^>]*>/i, `<meta property="og:locale" content="${locale}" />`);
  out = upsertTag(out, /<meta\s+name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${title}" />`);
  out = upsertTag(out, /<meta\s+name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${description}" />`);
  out = upsertTag(out, /<meta\s+name="twitter:image"[^>]*>/i, `<meta name="twitter:image" content="${ogImage}" />`);
  out = upsertTag(out, /<link\s+rel="alternate"\s+hreflang="fr"[^>]*>/i, `<link rel="alternate" hreflang="fr" href="${canonical}" />`);
  out = upsertTag(out, /<link\s+rel="alternate"\s+hreflang="x-default"[^>]*>/i, `<link rel="alternate" hreflang="x-default" href="${canonical}" />`);

  if (seo.jsonLd) {
    const jsonLd = JSON.stringify(seo.jsonLd).replaceAll('<', '\\u003c');
    out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/i, `<script type="application/ld+json">\n${jsonLd}\n    </script>`);
  }

  return out;
}

async function writeRouteHtml(template, routePath, seo) {
  const html = applySeo(template, seo);
  if (routePath === '/') {
    await writeFile(path.join(distDir, 'index.html'), html, 'utf8');
    return;
  }
  const dir = path.join(distDir, routePath.replace(/^\/+/, ''));
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), html, 'utf8');
}

function projectSeo(project) {
  const slug = encodeURIComponent(project.slug.trim());
  const canonical = `${siteUrl}/projets/${slug}`;
  const title = `${project.title} | ${siteName}`;
  const description = project.shortDescription?.trim() || `Découvrez le projet ${project.title} de ${siteName}.`;
  const image = project.coverImageUrl?.trim() || defaultOgImage;
  return {
    title,
    description,
    canonical,
    ogImage: image,
    ogType: 'article',
    robots: 'index, follow',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CreativeWork',
          '@id': `${canonical}#project`,
          name: project.title,
          headline: project.title,
          description,
          url: canonical,
          image,
          inLanguage: 'fr-FR',
          author: { '@type': 'Person', name: siteName },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonical}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Projets', item: `${siteUrl}/projets` },
            { '@type': 'ListItem', position: 3, name: project.title, item: canonical },
          ],
        },
      ],
    },
  };
}

async function main() {
  const parsedSiteUrl = new URL(siteUrl);
  if (!['http:', 'https:'].includes(parsedSiteUrl.protocol)) {
    throw new Error('VITE_SITE_URL must be an absolute HTTP(S) URL.');
  }

  const template = await readFile(path.join(distDir, 'index.html'), 'utf8');
  const projects = await fetchPublishedProjects();

  const entries = publicRoutes.map(({ path: route, priority }) =>
    sitemapEntry(new URL(route, `${siteUrl}/`).toString(), priority),
  );

  for (const route of publicRoutes) {
    const canonical = route.path === '/' ? `${siteUrl}/` : `${siteUrl}${route.path}`;
    await writeRouteHtml(template, route.path, {
      title: route.title,
      description: route.description,
      canonical,
      ogImage: defaultOgImage,
      ogType: route.path === '/' ? 'website' : 'website',
      robots: 'index, follow',
      jsonLd: route.path === '/' ? undefined : {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            '@id': `${siteUrl}/projets#collection`,
            url: `${siteUrl}/projets`,
            name: route.title,
            description: route.description,
            inLanguage: 'fr-FR',
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${siteUrl}/projets#breadcrumb`,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${siteUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Projets', item: `${siteUrl}/projets` },
            ],
          },
        ],
      },
    });
  }

  for (const project of projects) {
    const lastModified = validDate(project.updatedAt) || validDate(project.publishedAt);
    const slug = project.slug.trim();
    entries.push(
      sitemapEntry(
        new URL(`/projets/${encodeURIComponent(slug)}`, `${siteUrl}/`).toString(),
        '0.6',
        lastModified,
      ),
    );
    await writeRouteHtml(template, `/projets/${encodeURIComponent(slug)}`, projectSeo(project));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
  await mkdir(distDir, { recursive: true });
  await writeFile(path.join(distDir, 'sitemap.xml'), xml, 'utf8');
  await writeFile(
    path.join(distDir, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
    'utf8',
  );

  console.log(`Sitemap generated with ${entries.length} public URL(s).`);
  console.log(`Static route HTML generated for ${publicRoutes.length + projects.length} route(s).`);
}

await main();
