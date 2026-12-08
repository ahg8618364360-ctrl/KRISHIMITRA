import type { Language } from '../types';
import { en, type TranslationDictionary } from './en';
import { kn } from './kn';

export const dictionaries: Record<Language, TranslationDictionary> = {
  en,
  kn,
};

export function formatTemplate(template: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.split(`{${key}}`).join(value),
    template,
  );
}
