import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { OnlineDemoBanner } from './OnlineDemoBanner';
import { REPOSITORY_URL } from './repo';

const TITLE = "You're viewing the online demo";

describe('online demo banner', () => {
  beforeEach(() => localStorage.clear());

  it('links to every way of getting your own copy', () => {
    render(<OnlineDemoBanner />);
    const banner = screen.getByRole('region', { name: TITLE });
    expect(banner).toHaveTextContent('npm run check');
    const repoPath = new URL(REPOSITORY_URL).pathname;
    expect(screen.getByRole('link', { name: 'Open in StackBlitz' })).toHaveAttribute('href', `https://stackblitz.com/github${repoPath}`);
    expect(screen.getByRole('link', { name: 'Open in GitHub Codespaces' })).toHaveAttribute('href', `https://codespaces.new${repoPath}`);
    expect(screen.getByRole('link', { name: 'Fork on GitHub' })).toHaveAttribute('href', `${REPOSITORY_URL}/fork`);
    expect(screen.getByRole('link', { name: 'Clone and run locally' })).toHaveAttribute('href', `${REPOSITORY_URL}#quick-start`);
  });

  it('closes with the × button and stays closed', async () => {
    const first = render(<OnlineDemoBanner />);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('region', { name: TITLE })).toBeNull();
    first.unmount();

    render(<OnlineDemoBanner />);
    expect(screen.queryByRole('region', { name: TITLE })).toBeNull();
  });

  it('is not shown outside the Pages build', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('region', { name: TITLE })).toBeNull();
  });
});
