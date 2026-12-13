import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { setTheme } from '@shared/theme';
import { App } from './App';

afterEach(() => {
  setTheme('dark');
  localStorage.removeItem('rsbd:theme');
});

describe('theme switch', () => {
  it('is dark by default and switches the whole document to light and back', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    const toggle = screen.getByRole('switch', { name: 'Dark theme' });
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.dataset.theme).toBe('dark');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('rsbd:theme')).toBe('"light"');

    fireEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
