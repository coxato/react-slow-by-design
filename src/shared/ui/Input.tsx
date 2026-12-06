import { useId, type InputHTMLAttributes } from 'react';
import styles from './Input.module.css';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Visible label. Use `aria-label` instead when there is no room for one. */
  label?: string;
}

export function Input({ label, className, id, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const input = <input id={inputId} className={[styles.input, className].filter(Boolean).join(' ')} {...props} />;
  if (!label) return input;
  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      {input}
    </div>
  );
}
