import { nextTheme, parseStoredTheme, THEME_STORAGE_KEY, type Theme } from '../lib/theme';

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.dataset.theme = 'dark';
  } else {
    delete root.dataset.theme;
  }

  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', theme);
  }

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.setAttribute('content', theme === 'dark' ? '#111110' : '#F6F4EE');
  }

  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
    );
  }

  window.dispatchEvent(new CustomEvent('pluto:themechange', { detail: { theme } }));
}

function readStoredTheme(): Theme {
  try {
    return parseStoredTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }
}

function persistTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Restricted storage mode: keep in-memory DOM theme active
  }
}

function initThemeToggle(): void {
  const btn = document.getElementById('theme-toggle');
  const current = readStoredTheme();
  applyTheme(current);

  if (btn) {
    btn.addEventListener('click', () => {
      const active: Theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      const target = nextTheme(active);
      applyTheme(target);
      persistTheme(target);
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key === THEME_STORAGE_KEY) {
      applyTheme(parseStoredTheme(event.newValue));
    }
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      applyTheme(readStoredTheme());
    }
  });
}

initThemeToggle();
