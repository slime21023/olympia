export type ThemeColorValue = string | { light: string; dark: string };

export type ThemeSchemeMode = 'system' | 'dark' | 'light';

export type ThemeRadiusPreset = 'sharp' | 'default' | 'rounded';

export type SidebarExpandMode = 'all' | 'active';

export type MermaidThemeName = 'default' | 'dark' | 'neutral' | 'forest' | 'base' | (string & {});

export interface ThemeColors {
  canvas?: ThemeColorValue;
  surface?: ThemeColorValue;
  surfaceRaised?: ThemeColorValue;
  surfaceOverlay?: ThemeColorValue;
  surfaceHigh?: ThemeColorValue;
  surfaceHighest?: ThemeColorValue;
  codeBg?: ThemeColorValue;
  border?: ThemeColorValue;
  borderSubtle?: ThemeColorValue;
  text?: ThemeColorValue;
  textSecondary?: ThemeColorValue;
  textMuted?: ThemeColorValue;
  primary?: ThemeColorValue;
  primaryHover?: ThemeColorValue;
  primaryText?: ThemeColorValue;
  secondary?: ThemeColorValue;
  tertiary?: ThemeColorValue;
  error?: ThemeColorValue;
  headerBg?: ThemeColorValue;
  scrollbarTrack?: ThemeColorValue;
  scrollbarThumb?: ThemeColorValue;
}

export interface OlympiaThemeConfig {
  appearance?: {
    defaultScheme?: ThemeSchemeMode;
    allowToggle?: boolean;
  };
  colors?: ThemeColors;
  typography?: {
    sans?: string;
    mono?: string;
    useGoogleFonts?: boolean;
  };
  layout?: {
    headerHeight?: string;
    sidebarWidth?: string;
    tocWidth?: string;
    proseMaxWidth?: string;
    radius?: ThemeRadiusPreset;
    sidebarExpand?: SidebarExpandMode;
  };
  mermaid?: {
    light?: MermaidThemeName;
    dark?: MermaidThemeName;
    themeVariables?: {
      light?: Record<string, string>;
      dark?: Record<string, string>;
    };
  };
}

const COLOR_VAR_MAP: Record<keyof ThemeColors, string> = {
  canvas: '--o-canvas',
  surface: '--o-surface',
  surfaceRaised: '--o-surface-raised',
  surfaceOverlay: '--o-surface-overlay',
  surfaceHigh: '--o-surface-high',
  surfaceHighest: '--o-surface-highest',
  codeBg: '--o-code-bg',
  border: '--o-border',
  borderSubtle: '--o-border-subtle',
  text: '--o-text',
  textSecondary: '--o-text-secondary',
  textMuted: '--o-text-muted',
  primary: '--o-primary',
  primaryHover: '--o-primary-hover',
  primaryText: '--o-primary-text',
  secondary: '--o-secondary',
  tertiary: '--o-tertiary',
  error: '--o-error',
  headerBg: '--o-header-bg',
  scrollbarTrack: '--scrollbar-track',
  scrollbarThumb: '--scrollbar-thumb',
};

const RADIUS_PRESETS: Record<ThemeRadiusPreset, Record<string, string>> = {
  sharp: {
    '--radius-sm': '0.125rem',
    '--radius-DEFAULT': '0.25rem',
    '--radius-md': '0.375rem',
    '--radius-lg': '0.5rem',
  },
  default: {
    '--radius-sm': '0.25rem',
    '--radius-DEFAULT': '0.5rem',
    '--radius-md': '0.75rem',
    '--radius-lg': '1rem',
  },
  rounded: {
    '--radius-sm': '0.375rem',
    '--radius-DEFAULT': '0.75rem',
    '--radius-md': '1rem',
    '--radius-lg': '1.25rem',
  },
};

export const THEME_PRESETS = {
  technicalPrecision: {
    appearance: { defaultScheme: 'system', allowToggle: true },
    colors: {
      canvas: { light: '#fafafa', dark: '#09090b' },
      surface: { light: '#ffffff', dark: '#131315' },
      surfaceRaised: { light: '#f4f4f5', dark: '#121215' },
      surfaceOverlay: { light: '#ffffff', dark: '#18181b' },
      surfaceHigh: { light: '#f4f4f5', dark: '#201f22' },
      surfaceHighest: { light: '#e4e4e7', dark: '#2a2a2c' },
      codeBg: { light: '#f4f4f6', dark: '#0f0f12' },
      border: { light: '#e4e4e7', dark: '#27272a' },
      borderSubtle: { light: 'rgba(0, 0, 0, 0.08)', dark: 'rgba(255, 255, 255, 0.08)' },
      text: { light: '#18181b', dark: '#e5e1e4' },
      textSecondary: { light: '#3f3f46', dark: '#c7c4d7' },
      textMuted: { light: '#71717a', dark: '#908fa0' },
      primary: { light: '#4f46e5', dark: '#6366f1' },
      primaryHover: { light: '#4338ca', dark: '#4f46e5' },
      primaryText: { light: '#4338ca', dark: '#c0c1ff' },
      secondary: { light: '#059669', dark: '#10b981' },
      tertiary: { light: '#d97706', dark: '#f59e0b' },
      error: { light: '#dc2626', dark: '#ffb4ab' },
      headerBg: { light: 'rgba(250, 250, 250, 0.85)', dark: 'rgba(9, 9, 11, 0.85)' },
    },
    layout: { radius: 'default' },
    mermaid: { light: 'default', dark: 'dark' },
  },
  paper: {
    appearance: { defaultScheme: 'light', allowToggle: true },
    colors: {
      canvas: { light: '#faf7f2', dark: '#161513' },
      surface: { light: '#fffdf9', dark: '#1c1a17' },
      surfaceRaised: { light: '#f3eee5', dark: '#211f1b' },
      surfaceOverlay: { light: '#fffdf9', dark: '#26231f' },
      surfaceHigh: { light: '#ebe4d8', dark: '#2d2a25' },
      surfaceHighest: { light: '#dfd6c7', dark: '#38342e' },
      codeBg: { light: '#f4efe6', dark: '#12110f' },
      border: { light: '#e2d9cb', dark: '#35312b' },
      borderSubtle: { light: 'rgba(41, 37, 36, 0.08)', dark: 'rgba(250, 247, 242, 0.08)' },
      text: { light: '#1c1917', dark: '#ede8e0' },
      textSecondary: { light: '#44403c', dark: '#cfc8bd' },
      textMuted: { light: '#78716c', dark: '#9c9488' },
      primary: { light: '#b45309', dark: '#f59e0b' },
      primaryHover: { light: '#92400e', dark: '#d97706' },
      primaryText: { light: '#92400e', dark: '#fcd34d' },
      secondary: { light: '#0f766e', dark: '#2dd4bf' },
      tertiary: { light: '#c2410c', dark: '#fb923c' },
      error: { light: '#b91c1c', dark: '#fca5a5' },
      headerBg: { light: 'rgba(250, 247, 242, 0.88)', dark: 'rgba(22, 21, 19, 0.88)' },
      scrollbarTrack: { light: '#f3eee5', dark: '#1c1a17' },
      scrollbarThumb: { light: '#c7bdb0', dark: '#4a453e' },
    },
    layout: { radius: 'sharp' },
    mermaid: { light: 'neutral', dark: 'dark' },
  },
  midnight: {
    appearance: { defaultScheme: 'dark', allowToggle: true },
    colors: {
      canvas: { light: '#f8fafc', dark: '#060a14' },
      surface: { light: '#ffffff', dark: '#0b1120' },
      surfaceRaised: { light: '#f1f5f9', dark: '#0f172a' },
      surfaceOverlay: { light: '#ffffff', dark: '#141e33' },
      surfaceHigh: { light: '#e2e8f0', dark: '#18243d' },
      surfaceHighest: { light: '#cbd5e1', dark: '#1f2e4d' },
      codeBg: { light: '#f1f5f9', dark: '#070d19' },
      border: { light: '#e2e8f0', dark: '#1e293b' },
      borderSubtle: { light: 'rgba(15, 23, 42, 0.08)', dark: 'rgba(148, 163, 184, 0.12)' },
      text: { light: '#0f172a', dark: '#f1f5f9' },
      textSecondary: { light: '#334155', dark: '#cbd5e1' },
      textMuted: { light: '#64748b', dark: '#94a3b8' },
      primary: { light: '#0284c7', dark: '#38bdf8' },
      primaryHover: { light: '#0369a1', dark: '#0ea5e9' },
      primaryText: { light: '#0369a1', dark: '#7dd3fc' },
      secondary: { light: '#059669', dark: '#34d399' },
      tertiary: { light: '#d97706', dark: '#fbbf24' },
      error: { light: '#dc2626', dark: '#f87171' },
      headerBg: { light: 'rgba(248, 250, 252, 0.85)', dark: 'rgba(6, 10, 20, 0.85)' },
      scrollbarTrack: { light: '#f1f5f9', dark: '#0b1120' },
      scrollbarThumb: { light: '#94a3b8', dark: '#334155' },
    },
    layout: { radius: 'rounded' },
    mermaid: { light: 'default', dark: 'dark' },
  },
} as const satisfies Record<string, OlympiaThemeConfig>;

/** Rejects unsafe characters so interpolated values cannot break out of `<style>` or CSS declarations. */
function sanitizeCssValue(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || /[;{}<>\\\r\n]/.test(trimmed)) return null;
  return trimmed;
}

function formatColorValue(value: ThemeColorValue): string | null {
  if (typeof value === 'string') return sanitizeCssValue(value);
  const light = sanitizeCssValue(value.light);
  const dark = sanitizeCssValue(value.dark);
  if (!light || !dark) return null;
  return `light-dark(${light}, ${dark})`;
}

function pushDeclaration(lines: string[], name: string, rawValue: string | undefined): void {
  if (!rawValue) return;
  const safe = sanitizeCssValue(rawValue);
  if (safe) lines.push(`  ${name}: ${safe};`);
}

/** Compiles an `OlympiaThemeConfig` into a `:root { ... }` CSS override block for `<head>`. */
export function resolveThemeCssVars(config?: OlympiaThemeConfig): string {
  if (!config) return '';
  const lines: string[] = [];

  if (config.colors) {
    for (const [key, cssVar] of Object.entries(COLOR_VAR_MAP) as Array<
      [keyof ThemeColors, string]
    >) {
      const value = config.colors[key];
      if (!value) continue;
      const formatted = formatColorValue(value);
      if (formatted) lines.push(`  ${cssVar}: ${formatted};`);
    }
  }

  if (config.typography) {
    pushDeclaration(lines, '--font-sans', config.typography.sans);
    pushDeclaration(lines, '--font-mono', config.typography.mono);
  }

  if (config.layout) {
    pushDeclaration(lines, '--header-height', config.layout.headerHeight);
    pushDeclaration(lines, '--sidebar-width', config.layout.sidebarWidth);
    pushDeclaration(lines, '--toc-width', config.layout.tocWidth);
    pushDeclaration(lines, '--prose-max-width', config.layout.proseMaxWidth);

    if (config.layout.radius) {
      for (const [cssVar, value] of Object.entries(RADIUS_PRESETS[config.layout.radius])) {
        lines.push(`  ${cssVar}: ${value};`);
      }
    }
  }

  return lines.length > 0 ? `:root {\n${lines.join('\n')}\n}` : '';
}
