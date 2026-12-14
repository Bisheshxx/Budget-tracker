/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** The .NET API's origin. Defaults to http://localhost:5222 (ADR 0013). */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
