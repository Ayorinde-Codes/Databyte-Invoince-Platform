/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DATABYTES_BACKEND_BASE_URL: string;
  readonly VITE_RECAPTCHA_SITE_KEY?: string;
  // Add other environment variables here as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
