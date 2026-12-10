/// <reference types="vite/client" />

/** github.com URL of the repository, from package.json (see vite.config.ts). */
declare const __REPOSITORY_URL__: string;

interface ImportMetaEnv {
  /** "true" in the GitHub Pages build: shows the online demo banner. */
  readonly VITE_ONLINE_DEMO?: string;
}
