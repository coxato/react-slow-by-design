import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Alert.module.css';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  tone?: AlertTone;
  /** Bold first line. Also the accessible name of the alert's region. */
  title: string;
  /** Shows a close (×) button when given. */
  onClose?: () => void;
  icon?: ReactNode;
  /** Accessible name of the close button. */
  closeLabel?: string;
}

/** A notice box with an optional close button. Not role="alert": it is not urgent and must not interrupt screen readers. */
export function Alert({ tone = 'info', title, onClose, icon, closeLabel = 'Close', className, children, ...props }: AlertProps) {
  const classes = [styles.alert, styles[tone], className].filter(Boolean).join(' ');
  return (
    <section aria-label={title} className={classes} {...props}>
      {icon ? (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <div className={styles.body}>
        <p className={styles.title}>{title}</p>
        {children}
      </div>
      {onClose ? (
        <button type="button" className={styles.close} onClick={onClose} aria-label={closeLabel}>
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </section>
  );
}
