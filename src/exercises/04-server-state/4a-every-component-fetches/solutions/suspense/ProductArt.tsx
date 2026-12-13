import type { CSSProperties } from 'react';
import { categoryArt } from './format';
import styles from './Storefront.module.css';

interface ProductArtProps {
  category: string;
  /** Picture number in the gallery: changes the angle and the light. */
  variant?: number;
  size?: 'small' | 'large';
}

/** Stand-in for a product photo. */
export function ProductArt({ category, variant = 0, size = 'small' }: ProductArtProps) {
  const { emoji, hue } = categoryArt(category);
  const style = { '--hue': hue, '--angle': `${135 + variant * 70}deg`, '--light': `${92 - variant * 6}%` } as CSSProperties;
  return (
    <div className={[styles.art, size === 'large' ? styles.artLarge : ''].join(' ')} style={style} aria-hidden="true">
      <span style={{ transform: `rotate(${variant * 12 - 12}deg)` }}>{emoji}</span>
    </div>
  );
}
