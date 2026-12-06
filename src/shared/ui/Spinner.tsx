import styles from './Spinner.module.css';

export interface SpinnerProps {
  size?: 'medium' | 'large';
  label?: string;
}

export function Spinner({ size = 'medium', label = 'Loading' }: SpinnerProps) {
  return <span role="status" aria-label={label} className={[styles.spinner, size === 'large' ? styles.large : ''].join(' ')} />;
}
