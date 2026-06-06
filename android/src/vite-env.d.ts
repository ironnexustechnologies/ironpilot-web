/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_API_BASE_URL?: string;
  /** Set to "true" to show the Google/Facebook sign-in buttons. Off by default in v1. */
  readonly VITE_ENABLE_OAUTH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
