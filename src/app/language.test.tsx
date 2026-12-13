import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { hudBridge } from '@shared/hud/bridge';
import { Hud } from '@shared/hud/Hud';
import { setLanguage } from '@shared/i18n';
import { perfRegistry } from '@shared/perf/registry';
import { App } from './App';
import { findExercise } from './catalog';

afterEach(() => {
  setLanguage('en');
  hudBridge.setExercise(null, null);
});

function renderApp(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  );
}

describe('language switch', () => {
  it('starts in English and translates the home page to Spanish', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Every screen here is slow on purpose.');
    const select = screen.getByRole('combobox', { name: 'Language' });
    expect(select).toHaveValue('en');
    expect(within(select).getAllByRole('option').map((option) => option.textContent)).toEqual(['English', 'Español']);

    fireEvent.change(select, { target: { value: 'es' } });
    expect(screen.getByRole('combobox', { name: 'Idioma' })).toHaveValue('es');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aquí todas las pantallas son lentas a propósito.');
    expect(screen.getByText('Escribir vuelve a renderizar toda la tabla')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Módulo 3\s+Listas largas/ })).toBeInTheDocument();
    expect(localStorage.getItem('rsbd:language')).toBe('"es"');
  });

  it('translates the instructions and the HUD without re-rendering the exercise', async () => {
    const runBefore = hudBridge.getState().runId;
    renderApp('/exercises/1a');
    render(<Hud />);
    await waitFor(() => expect(hudBridge.getState().runId).toBeGreaterThan(runBefore));
    await screen.findAllByTestId('product-row', {}, { timeout: 10_000 });
    const panel = await screen.findByRole('complementary', { name: 'Instructions' });
    await within(panel).findByRole('heading', { name: 'Your goal' });
    const before = perfRegistry.snapshot().commits;

    fireEvent.change(screen.getByRole('combobox', { name: 'Language' }), { target: { value: 'es' } });
    const spanishPanel = await screen.findByRole('complementary', { name: 'Instrucciones' });
    await within(spanishPanel).findByRole('heading', { name: 'Tu objetivo' });
    expect(within(spanishPanel).queryByText(/no están traducidas/)).toBeNull();
    // The page header; the README's own h1 comes after it.
    expect(screen.getAllByRole('heading', { level: 1 })[0]).toHaveTextContent('Escribir vuelve a renderizar toda la tabla');
    const hud = screen.getByRole('complementary', { name: 'Perf HUD' });
    expect(within(hud).getByRole('heading', { name: 'Commits de render' })).toBeInTheDocument();
    expect(within(hud).getByRole('button', { name: 'Reiniciar' })).toBeInTheDocument();
    // The exercise itself stays in English: the checks find it by these labels.
    expect(screen.getByLabelText('Product name')).toBeInTheDocument();

    // Shell re-renders (language, instructions panel) never reach the exercise.
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar instrucciones' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar instrucciones' }));
    expect(perfRegistry.snapshot().commits).toEqual(before);
  });

  it('falls back to the English README when there is no translation', async () => {
    const exercise = findExercise('1a');
    if (!exercise) throw new Error('1a not found');
    const english = await exercise.loadReadme('en');
    expect(english.translated).toBe(true);
    const missing = await exercise.loadReadme('xx');
    expect(missing).toEqual({ markdown: english.markdown, translated: false });
  });
});
