/// <reference types="vite/client" />

// Variables publiques lues par l'app : typées ici plutôt que castées à chaque
// lecture (`import.meta.env` est sinon indexé en `any`). Voir `.env.dist`.
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_STATIC_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
