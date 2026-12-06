import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'medium' | 'small';
}

export function Button({ variant = 'secondary', size = 'medium', className, type = 'button', ...props }: ButtonProps) {
  const classes = [styles.button, styles[variant], size === 'small' ? styles.small : '', className].filter(Boolean).join(' ');
  return <button type={type} className={classes} {...props} />;
}
