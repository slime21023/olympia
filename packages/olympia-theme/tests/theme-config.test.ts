import { describe, expect, test } from 'bun:test';
import { DEFAULT_LABELS, resolveLabels } from '../src/labels.ts';
import { THEME_PRESETS, resolveThemeCssVars } from '../src/theme-config.ts';

describe('resolveThemeCssVars', () => {
  test('returns empty string when config is empty or omitted', () => {
    expect(resolveThemeCssVars()).toBe('');
    expect(resolveThemeCssVars({})).toBe('');
  });

  test('renders single color values and light-dark pairs', () => {
    const css = resolveThemeCssVars({
      colors: {
        primary: '#e11d48',
        canvas: { light: '#fffcf8', dark: '#101012' },
      },
    });
    expect(css).toContain('--o-primary: #e11d48;');
    expect(css).toContain('--o-canvas: light-dark(#fffcf8, #101012);');
  });

  test('applies typography, layout dimensions, and radius presets', () => {
    const css = resolveThemeCssVars({
      typography: {
        sans: "'Inter', sans-serif",
        mono: "'Fira Code', monospace",
      },
      layout: {
        sidebarWidth: '280px',
        proseMaxWidth: '960px',
        radius: 'sharp',
      },
    });
    expect(css).toContain("--font-sans: 'Inter', sans-serif;");
    expect(css).toContain("--font-mono: 'Fira Code', monospace;");
    expect(css).toContain('--sidebar-width: 280px;');
    expect(css).toContain('--prose-max-width: 960px;');
    expect(css).toContain('--radius-DEFAULT: 0.25rem;');
  });

  test('ignores unsafe CSS values that attempt declaration or style breakout', () => {
    const css = resolveThemeCssVars({
      colors: {
        primary: 'red; } body { display: none',
        secondary: { light: '#000</style>', dark: '#fff' },
      },
      layout: {
        sidebarWidth: '260px\n}',
      },
    });
    expect(css).toBe('');
  });

  test('built-in presets compile to valid :root blocks', () => {
    for (const preset of Object.values(THEME_PRESETS)) {
      const css = resolveThemeCssVars(preset);
      expect(css.startsWith(':root {')).toBe(true);
      expect(css.endsWith('}')).toBe(true);
      expect(css).toContain('--o-primary:');
    }
  });
});

describe('resolveLabels', () => {
  test('merges partial overrides with defaults', () => {
    const labels = resolveLabels({ tocTitle: '本頁目錄', previousPage: '上一頁' });
    expect(labels.tocTitle).toBe('本頁目錄');
    expect(labels.previousPage).toBe('上一頁');
    expect(labels.nextPage).toBe(DEFAULT_LABELS.nextPage);
  });
});
