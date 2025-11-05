/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_API_BASE_URL: string;
  readonly VITE_GOOGLE_CLIENT_ID: string;
  readonly VITE_GOOGLE_CLIENT_SECRET: string;
  // Lägg till fler miljövariabler här allt eftersom de behövs
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
