import { useEffect } from 'react';
import {
  DEFAULT_LOCALE,
  getSiteUrl,
  resolveOgImage,
} from '@/lib/seo';

type JsonLdNode = Record<string, unknown>;

interface SeoOptions {
  title?: string;
  description?: string;
  keywords?: string[];
  canonicalPath?: string;
  siteUrl?: string;
  siteName?: string;
  ogImage?: string | null;
  ogImageAlt?: string;
  ogType?: 'website' | 'article';
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  locale?: string;
  twitterHandle?: string | null;
  author?: string;
  publishedTime?: string | null;
  modifiedTime?: string | null;
  jsonLd?: JsonLdNode | JsonLdNode[] | null;
  jsonLdId?: string;
}

function upsertMeta(attr: 'name' | 'property', key: string, content?: string | null) {
  const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (content === undefined || content === null || content === '') {
    existing?.remove();
    return;
  }
  const el = existing ?? document.createElement('meta');
  if (!existing) {
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, extra?: Record<string, string>) {
  const selector = extra?.hreflang
    ? `link[rel="${rel}"][hreflang="${extra.hreflang}"]`
    : `link[rel="${rel}"]`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (extra) {
      Object.entries(extra).forEach(([name, value]) => el!.setAttribute(name, value));
    }
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function useSeo(options: SeoOptions) {
  const {
    title,
    description,
    keywords,
    canonicalPath = '/',
    siteUrl,
    siteName,
    ogImage,
    ogImageAlt,
    ogType = 'website',
    robotsIndex = true,
    robotsFollow = true,
    locale = DEFAULT_LOCALE,
    twitterHandle,
    author,
    publishedTime,
    modifiedTime,
    jsonLd,
    jsonLdId = 'seo-jsonld',
  } = options;

  const jsonLdPayload = Array.isArray(jsonLd)
    ? jsonLd.length > 0
      ? { '@context': 'https://schema.org', '@graph': jsonLd }
      : null
    : jsonLd ?? null;
  const jsonLdString = jsonLdPayload ? JSON.stringify(jsonLdPayload) : null;
  const keywordsString = keywords && keywords.length > 0 ? keywords.join(', ') : undefined;

  useEffect(() => {
    const base = getSiteUrl(siteUrl);
    const normalizedPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    const canonical = normalizedPath === '/' ? `${base}/` : `${base}${normalizedPath}`;

    const resolvedImage = resolveOgImage(ogImage, base);
    const resolvedImageAlt = ogImageAlt || title || siteName || 'Rindra Léon — Portfolio';

    document.documentElement.lang = locale.replace('_', '-');
    if (title) document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', keywordsString);
    upsertMeta(
      'name',
      'robots',
      `${robotsIndex ? 'index' : 'noindex'}, ${robotsFollow ? 'follow' : 'nofollow'}`,
    );
    upsertMeta('name', 'author', author || siteName);
    upsertLink('canonical', canonical);
    upsertLink('alternate', canonical, { hreflang: 'fr' });
    upsertLink('alternate', canonical, { hreflang: 'x-default' });

    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', siteName);
    upsertMeta('property', 'og:locale', locale);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:image', resolvedImage);
    upsertMeta('property', 'og:image:secure_url', resolvedImage);
    upsertMeta('property', 'og:image:alt', resolvedImageAlt);
    upsertMeta('property', 'og:image:width');
    upsertMeta('property', 'og:image:height');

    if (ogType === 'article') {
      upsertMeta('property', 'article:published_time', publishedTime);
      upsertMeta('property', 'article:modified_time', modifiedTime || publishedTime);
      upsertMeta('property', 'article:author', author || siteName);
    } else {
      upsertMeta('property', 'article:published_time', null);
      upsertMeta('property', 'article:modified_time', null);
      upsertMeta('property', 'article:author', null);
    }

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', resolvedImage);
    upsertMeta('name', 'twitter:image:alt', resolvedImageAlt);
    upsertMeta('name', 'twitter:creator', twitterHandle);
    upsertMeta('name', 'twitter:site', twitterHandle);

    const existingScript = document.getElementById(jsonLdId);
    if (jsonLdString) {
      let script = existingScript as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = jsonLdId;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = jsonLdString;
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [
    title,
    description,
    keywordsString,
    canonicalPath,
    siteUrl,
    siteName,
    ogImage,
    ogImageAlt,
    ogType,
    robotsIndex,
    robotsFollow,
    locale,
    twitterHandle,
    author,
    publishedTime,
    modifiedTime,
    jsonLdString,
    jsonLdId,
  ]);
}

