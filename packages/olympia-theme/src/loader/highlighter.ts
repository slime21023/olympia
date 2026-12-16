import { createHighlighter, type BundledTheme, type Highlighter } from 'shiki';

export type ShikiThemePair = {
  dark: BundledTheme;
  light: BundledTheme;
};

export const SHIKI_THEMES: ShikiThemePair = {
  dark: 'github-dark-default',
  light: 'github-light-default',
};

const SUPPORTED_LANGUAGES = [
  'typescript',
  'javascript',
  'json',
  'bash',
  'shell',
  'html',
  'css',
  'asciidoc',
  'yaml',
  'toml',
  'astro',
  'sql',
  'http',
  'markdown',
  'plaintext',
];

const highlighterCache = new Map<string, Promise<Highlighter>>();

export function getOlympiaHighlighter(themes: ShikiThemePair = SHIKI_THEMES): Promise<Highlighter> {
  const key = `${themes.dark}::${themes.light}`;
  let cached = highlighterCache.get(key);
  if (!cached) {
    cached = createHighlighter({
      themes: [themes.dark, themes.light],
      langs: SUPPORTED_LANGUAGES,
    });
    highlighterCache.set(key, cached);
  }
  return cached;
}

/** Falls back to `plaintext` for languages the highlighter did not load. */
export function resolveLanguage(highlighter: Highlighter, lang: string): string {
  return highlighter.getLoadedLanguages().includes(lang) ? lang : 'plaintext';
}

export function highlightCode(
  highlighter: Highlighter,
  code: string,
  lang: string,
  /** 1-based line number to callout numbers, appended to that line as numbered badges. */
  callouts: Map<number, number[]> = new Map(),
  themes: ShikiThemePair = SHIKI_THEMES,
): string {
  return highlighter.codeToHtml(code, {
    lang,
    themes,
    defaultColor: false,
    transformers:
      callouts.size > 0
        ? [
            {
              line(node, line) {
                for (const number of callouts.get(line) ?? []) {
                  node.children.push(
                    { type: 'text', value: ' ' },
                    {
                      type: 'element',
                      tagName: 'span',
                      properties: { class: 'o-conum', 'data-value': String(number) },
                      children: [{ type: 'text', value: String(number) }],
                    },
                  );
                }
              },
            },
          ]
        : [],
  });
}
