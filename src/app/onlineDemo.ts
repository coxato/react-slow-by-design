import { REPOSITORY_URL } from './repo';

/** True in the GitHub Pages build (the Pages workflow sets VITE_ONLINE_DEMO=true). */
export const IS_ONLINE_DEMO = import.meta.env.VITE_ONLINE_DEMO === 'true';

/** "owner/repo", from the github.com repository URL. */
const repoPath = new URL(REPOSITORY_URL).pathname.replace(/^\//, '');

export const WORKSPACE_LINKS = {
  stackblitz: `https://stackblitz.com/github/${repoPath}`,
  codespaces: `https://codespaces.new/${repoPath}`,
  fork: `${REPOSITORY_URL}/fork`,
  quickStart: `${REPOSITORY_URL}#quick-start`,
};
