import { afterEach, describe, expect, it } from 'vitest';
import { en } from './en';
import { es } from './es';
import { formatNumber, i18n, setLanguage } from './index';

/** `{ a: { b: 'x' } }` → `[['a.b', 'x']]` */
function flatten(object: object, prefix = ''): [string, string][] {
  return Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'string' ? [[`${prefix}${key}`, value] as [string, string]] : flatten(value as object, `${prefix}${key}.`),
  );
}

/** What a translation must keep: `{{variables}}` and `<tags>`. */
function placeholders(text: string): string[] {
  return [...text.matchAll(/\{\{\s*[\w.]+\s*\}\}|<\/?[a-z]+\s*\/?>/g)].map((match) => match[0].replace(/\s/g, '')).sort();
}

afterEach(() => setLanguage('en'));

describe('translations', () => {
  const spanish = new Map(flatten(es));

  it.each(flatten(en))('es keeps the variables and tags of %s', (key, english) => {
    const translated = spanish.get(key);
    expect(translated?.trim(), key).toBeTruthy();
    expect(placeholders(translated ?? '')).toEqual(placeholders(english));
  });
});

describe('language', () => {
  it('starts in English', () => {
    expect(i18n.language).toBe('en');
    expect(i18n.t('hud.reset')).toBe('Reset');
  });

  it('switches, remembers the choice and sets <html lang>', () => {
    setLanguage('es');
    expect(i18n.t('hud.reset')).toBe('Reiniciar');
    expect(localStorage.getItem('rsbd:language')).toBe('"es"');
    expect(document.documentElement.lang).toBe('es');
  });

  it('formats numbers the way each language writes them', () => {
    expect(formatNumber(20000, 'en')).toBe('20,000');
    expect(formatNumber(20000, 'es')).toBe('20.000');
  });
});
