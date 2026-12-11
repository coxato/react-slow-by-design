import i18next from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import { readStorage, writeStorage } from '../storage';
import { en, type Translation } from './en';
import { es } from './es';

/**
 * One i18next instance for the app shell and the HUD (two React roots).
 * Only instructions and labels are translated. Exercise code stays in
 * English. English until the learner picks another language; the choice is
 * remembered in localStorage.
 */

export const LANGUAGES = ['en', 'es'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Each language in its own words, for the switch. */
export const LANGUAGE_NAMES: Record<Language, string> = { en: 'English', es: 'Español' };

const STORAGE_KEY = 'language';
const NUMBER_LOCALE: Record<Language, string> = { en: 'en-US', es: 'es-ES' };

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: Translation };
  }
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}

function storedLanguage(): Language {
  const stored = readStorage<unknown>(STORAGE_KEY, 'en');
  return isLanguage(stored) ? stored : 'en';
}

function setDocumentLanguage(language: Language) {
  if (typeof document !== 'undefined') document.documentElement.lang = language;
}

const initial = storedLanguage();

void i18next.use(initReactI18next).init({
  lng: initial,
  fallbackLng: 'en',
  supportedLngs: [...LANGUAGES],
  resources: { en: { translation: en }, es: { translation: es } },
  // React escapes text already.
  interpolation: { escapeValue: false },
  // Resources are bundled: initialize synchronously, never suspend.
  initAsync: false,
  react: { useSuspense: false },
});
setDocumentLanguage(initial);

export const i18n = i18next;

export function setLanguage(language: Language): void {
  writeStorage(STORAGE_KEY, language);
  setDocumentLanguage(language);
  void i18next.changeLanguage(language);
}

/** The current language. Re-renders the component when it changes. */
export function useLanguage(): Language {
  const { i18n: instance } = useTranslation();
  return isLanguage(instance.resolvedLanguage) ? instance.resolvedLanguage : 'en';
}

export function formatNumber(value: number, language: Language): string {
  return value.toLocaleString(NUMBER_LOCALE[language]);
}
