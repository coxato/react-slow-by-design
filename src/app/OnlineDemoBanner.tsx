import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Alert } from '@shared/ui';
import { readStorage, writeStorage } from '@shared/storage';
import { WORKSPACE_LINKS } from './onlineDemo';
import styles from './OnlineDemoBanner.module.css';

const STORAGE_KEY = 'online-demo-banner-closed';

/** Tells visitors of the hosted demo where they can actually fix the exercises. */
export function OnlineDemoBanner() {
  const { t } = useTranslation();
  const [closed, setClosed] = useState(() => readStorage(STORAGE_KEY, false));
  if (closed) return null;

  function close() {
    writeStorage(STORAGE_KEY, true);
    setClosed(true);
  }

  return (
    <div className={styles.wrapper}>
      <Alert title={t('banner.title')} icon="ℹ" onClose={close} closeLabel={t('common.close')}>
        <p className={styles.text}>
          <Trans i18nKey="banner.text" components={{ code: <code /> }} />
        </p>
        <ul className={styles.links}>
          <li>
            <a href={WORKSPACE_LINKS.stackblitz} target="_blank" rel="noreferrer">
              {t('banner.stackblitz')}
            </a>
          </li>
          <li>
            <a href={WORKSPACE_LINKS.codespaces} target="_blank" rel="noreferrer">
              {t('banner.codespaces')}
            </a>
          </li>
          <li>
            <a href={WORKSPACE_LINKS.fork} target="_blank" rel="noreferrer">
              {t('banner.fork')}
            </a>
          </li>
          <li>
            <a href={WORKSPACE_LINKS.quickStart} target="_blank" rel="noreferrer">
              {t('banner.local')}
            </a>
          </li>
        </ul>
      </Alert>
    </div>
  );
}
