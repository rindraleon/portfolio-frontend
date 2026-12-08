/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_URL?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_FACEBOOK_URL?: string;
  readonly VITE_WHATSAPP_NUMBER?: string;
  readonly SITEMAP_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
