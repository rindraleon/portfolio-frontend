import type { ApiEnvelope } from '@/types';

const RAW_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  ''
)
  .trim()
  .replace(/\/$/, '');
export const API_BASE = RAW_BASE
  ? `${RAW_BASE.replace(/\/api(?:\/v1)?$/i, '')}/api/v1`
  : '/api/v1';

export class ApiError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  let url = `${API_BASE}${normalizedPath}`;
  if (query) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    });
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }
  return url;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  let requestBody: BodyInit | undefined;

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: requestBody,
  });

  const text = await response.text();
  const contentType = response.headers.get('content-type') ?? '';
  let payload: ApiEnvelope<T> | null = null;
  if (text) {
    try {
      payload = JSON.parse(text) as ApiEnvelope<T>;
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const rawMsg = payload?.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(' ')
      : rawMsg || `Erreur API (${response.status})`;
    throw new ApiError(message, response.status, payload);
  }

  if (!payload) {
    throw new ApiError(
      contentType.includes('text/html')
        ? 'Réponse non valide reçue de l’API. Vérifiez la configuration VITE_API_BASE_URL.'
        : 'Réponse API illisible ou vide.',
      response.status,
    );
  }

  return (payload?.data ?? null) as T;
}
