import type { Profile, Project } from '@/types';

export const DEFAULT_SITE_URL = 'https://rindra-leon.vercel.app';
export const DEFAULT_OG_IMAGE_PATH = '/images/profile.webp';
export const DEFAULT_LOCALE = 'fr_FR';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function getSiteUrl(explicit?: string | null): string {
  const candidate = explicit?.trim() || import.meta.env.VITE_SITE_URL?.trim() || DEFAULT_SITE_URL;
  return candidate.replace(/\/+$/, '');
}

export function absoluteUrl(path: string, siteUrl?: string | null): string {
  if (/^https?:\/\//i.test(path)) return path;
  const base = getSiteUrl(siteUrl);
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized === '/' ? `${base}/` : `${base}${normalized}`;
}

export function getDefaultOgImage(siteUrl?: string | null): string {
  return absoluteUrl(DEFAULT_OG_IMAGE_PATH, siteUrl);
}

export function resolveOgImage(
  image: string | null | undefined,
  siteUrl?: string | null,
): string {
  const value = image?.trim();
  if (!value) return getDefaultOgImage(siteUrl);
  return absoluteUrl(value, siteUrl);
}

export function buildPersonNode(profile?: Profile | null, siteUrl?: string | null) {
  const url = getSiteUrl(siteUrl);
  const sameAs = [
    profile?.githubUrl,
    profile?.linkedinUrl,
    profile?.twitterUrl,
    profile?.websiteUrl,
  ].filter((value): value is string => Boolean(value && value.trim()));

  return {
    '@type': 'Person',
    '@id': `${url}/#person`,
    name: profile?.fullName?.trim() || 'Rindra Léon',
    jobTitle: profile?.headline?.trim() || 'Développeur Frontend & Full-stack',
    description: profile?.heroTagline?.trim() || undefined,
    url: `${url}/`,
    image: profile?.avatarUrl?.trim()
      ? absoluteUrl(profile.avatarUrl.trim(), url)
      : undefined,
    email: profile?.email?.trim() ? `mailto:${profile.email.trim()}` : undefined,
    telephone: profile?.phone?.trim() ? profile.phone.replace(/\s+/g, '') : undefined,
    address: profile?.location?.trim()
      ? { '@type': 'PostalAddress', addressLocality: profile.location.trim() }
      : undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  };
}

export function buildWebSiteNode(siteName?: string | null, siteUrl?: string | null) {
  const url = getSiteUrl(siteUrl);
  return {
    '@type': 'WebSite',
    '@id': `${url}/#website`,
    url: `${url}/`,
    name: siteName?.trim() || 'Rindra Léon — Portfolio',
    description:
      'Portfolio de Rindra Léon, développeur frontend et full-stack basé à Madagascar. Applications web et mobiles modernes en TypeScript, React, NestJS et Flutter.',
    inLanguage: 'fr-FR',
    publisher: { '@id': `${url}/#person` },
  };
}

export function buildProfilePageNode(siteName?: string | null, siteUrl?: string | null) {
  const url = getSiteUrl(siteUrl);
  return {
    '@type': 'ProfilePage',
    '@id': `${url}/#profilepage`,
    url: `${url}/`,
    name: siteName?.trim() || 'Rindra Léon — Portfolio',
    inLanguage: 'fr-FR',
    isPartOf: { '@id': `${url}/#website` },
    about: { '@id': `${url}/#person` },
    mainEntity: { '@id': `${url}/#person` },
  };
}

export function buildBreadcrumbNode(items: BreadcrumbItem[], siteUrl?: string | null) {
  const url = getSiteUrl(siteUrl);
  const last = items[items.length - 1];
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(last?.path ?? '/', url)}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, url),
    })),
  };
}

export function buildProjectNode(project: Project, siteUrl?: string | null) {
  const url = getSiteUrl(siteUrl);
  const canonical = absoluteUrl(`/projets/${project.slug}`, url);
  const keywords = project.technologies?.map((tech) => tech.name).filter(Boolean).join(', ');
  const sameAs = [project.demoUrl, project.githubUrl, project.docsUrl].filter(
    (value): value is string => Boolean(value && value.trim()),
  );

  return {
    '@type': 'CreativeWork',
    '@id': `${canonical}#project`,
    name: project.title,
    headline: project.title,
    description: project.shortDescription || undefined,
    url: canonical,
    mainEntityOfPage: canonical,
    image: project.coverImageUrl ? absoluteUrl(project.coverImageUrl, url) : undefined,
    datePublished: project.publishedAt || undefined,
    inLanguage: 'fr-FR',
    author: { '@id': `${url}/#person` },
    creator: { '@id': `${url}/#person` },
    keywords: keywords || undefined,
    about: project.category?.name || undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  };
}

export function buildProjectsCollectionNode(options: {
  projects: Project[];
  siteName?: string | null;
  siteUrl?: string | null;
  description?: string;
}) {
  const { projects, siteName, siteUrl, description } = options;
  const url = getSiteUrl(siteUrl);
  return {
    '@type': 'CollectionPage',
    '@id': `${url}/projets#collection`,
    url: `${url}/projets`,
    name: `Tous les projets | ${siteName?.trim() || 'Portfolio'}`,
    description:
      description ||
      'Catalogue complet des réalisations web, mobile, full-stack et architecture logicielle.',
    inLanguage: 'fr-FR',
    isPartOf: { '@id': `${url}/#website` },
    about: { '@id': `${url}/#person` },
    mainEntity:
      projects.length > 0
        ? {
            '@type': 'ItemList',
            numberOfItems: projects.length,
            itemListElement: projects.map((project, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: project.title,
              url: absoluteUrl(`/projets/${project.slug}`, url),
            })),
          }
        : undefined,
  };
}
