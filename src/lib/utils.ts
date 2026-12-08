import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const FALLBACK_PROFILE_IMAGE = '/images/profile.webp';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function normalizeMediaUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http://localhost:4000/api/')) {
    const base = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '')
      .trim()
      .replace(/\/api\/v1\/?$/, '')
      .replace(/\/$/, '');
    return `${base}${url.replace('http://localhost:4000', '')}`;
  }
  return url;
}
