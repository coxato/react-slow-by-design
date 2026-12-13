import type { CSSProperties } from 'react';
import styles from './PeoplePage.module.css';

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function hue(id: string): number {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
}

export function Avatar({ userId, name, size = 'medium' }: { userId: string; name: string; size?: 'small' | 'medium' | 'large' }) {
  return (
    <span className={[styles.avatar, styles[size]].join(' ')} style={{ '--hue': hue(userId) } as CSSProperties} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
