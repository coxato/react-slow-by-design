import { installRenderHighlighter } from './highlighter';

// Side effect on purpose: import this before anything that imports react-dom,
// so React finds the hook when it starts. See highlighter.ts.
installRenderHighlighter();
