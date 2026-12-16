export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'pluto-theme';

export function parseStoredTheme(value: string | null | undefined): Theme {
  return value === 'dark' ? 'dark' : 'light';
}

export function nextTheme(current: Theme): Theme {
  return current === 'dark' ? 'light' : 'dark';
}
