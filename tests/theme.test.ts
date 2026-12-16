import { describe, expect, test } from 'bun:test';
import { nextTheme, parseStoredTheme } from '../src/lib/theme';

describe('theme state resolver', () => {
  test('defaults to light when storage is empty or corrupted', () => {
    expect(parseStoredTheme(null)).toBe('light');
    expect(parseStoredTheme(undefined)).toBe('light');
    expect(parseStoredTheme('')).toBe('light');
    expect(parseStoredTheme('light')).toBe('light');
    expect(parseStoredTheme('system')).toBe('light');
    expect(parseStoredTheme('DARK')).toBe('light');
  });

  test('parses dark strictly when value is exact "dark"', () => {
    expect(parseStoredTheme('dark')).toBe('dark');
  });

  test('toggles cleanly between light and dark', () => {
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('light');
  });
});
