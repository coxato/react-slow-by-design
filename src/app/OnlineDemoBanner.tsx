import { useState } from 'react';
import { Alert } from '@shared/ui';
import { readStorage, writeStorage } from '@shared/storage';
import { WORKSPACE_LINKS } from './onlineDemo';
import styles from './OnlineDemoBanner.module.css';

const STORAGE_KEY = 'online-demo-banner-closed';

/** Tells visitors of the hosted demo where they can actually fix the exercises. */
export function OnlineDemoBanner() {
  const [closed, setClosed] = useState(() => readStorage(STORAGE_KEY, false));
  if (closed) return null;

  function close() {
    writeStorage(STORAGE_KEY, true);
    setClosed(true);
  }

  return (
    <div className={styles.wrapper}>
      <Alert title="You're viewing the online demo" icon="ℹ" onClose={close}>
        <p className={styles.text}>
          Here you can feel how slow each screen is and measure it with the Perf HUD. To fix the problems in the real code and
          run <code>npm run check</code>, get your own copy:
        </p>
        <ul className={styles.links}>
          <li>
            <a href={WORKSPACE_LINKS.stackblitz} target="_blank" rel="noreferrer">
              Open in StackBlitz
            </a>
          </li>
          <li>
            <a href={WORKSPACE_LINKS.codespaces} target="_blank" rel="noreferrer">
              Open in GitHub Codespaces
            </a>
          </li>
          <li>
            <a href={WORKSPACE_LINKS.fork} target="_blank" rel="noreferrer">
              Fork on GitHub
            </a>
          </li>
          <li>
            <a href={WORKSPACE_LINKS.quickStart} target="_blank" rel="noreferrer">
              Clone and run locally
            </a>
          </li>
        </ul>
      </Alert>
    </div>
  );
}
