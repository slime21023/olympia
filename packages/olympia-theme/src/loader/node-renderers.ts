import type { AbstractBlock, Block, Inline, List, ListItem, Section } from '@asciidoctor/core';
import type { Highlighter } from 'shiki';
import {
  CHECK_ICON,
  CHECKBOX_CHECKED_ICON,
  CHECKBOX_ICON,
  COPY_ICON,
  getCalloutIcon,
  MENU_CARET_ICON,
} from '../icons.ts';
import type { HeadingItem } from '../types.ts';
import { withBase } from '../utils/base.ts';
import { escapeHtml, htmlToPlainText, unescapeHtml } from '../utils/html.ts';
import { extractCallouts, unescapeCalloutMarkers } from './callouts.ts';
import { highlightCode, resolveLanguage, type ShikiThemePair } from './highlighter.ts';
import { renderMath, type MathNotation } from './math.ts';

export interface RenderContext {
  highlighter: Highlighter;
  shikiThemes: ShikiThemePair;
  /** Filled as sections are rendered; read after `doc.convert()` completes. */
  headings: HeadingItem[];
  /** The site's Astro `base` path, prefixed to root-relative links. */
  basePath: string;
}

const TOC_MIN_DEPTH = 2;
const TOC_MAX_DEPTH = 4;
const MAX_HEADING_TAG_LEVEL = 6;

/** Level 1 AsciiDoc sections render as `<h2>`; only depths 2-4 are listed in the TOC. */
export function renderSection(node: Section, ctx: RenderContext): string {
  const level = node.getLevel() + 1;
  const id = node.getId() || '';
  const rawTitle = node.getTitle() || '';
  if (level >= TOC_MIN_DEPTH && level <= TOC_MAX_DEPTH && id) {
    ctx.headings.push({ depth: level, slug: id, text: htmlToPlainText(rawTitle) });
  }
  const tag = `h${Math.min(Math.max(level, TOC_MIN_DEPTH), MAX_HEADING_TAG_LEVEL)}`;
  const role = node.getRole() ? ` ${node.getRole()}` : '';
  return `<section class="o-section o-section--l${level}${role}" aria-labelledby="${id}">
          <${tag} id="${id}" class="o-heading o-heading--l${level}">
            <a class="o-heading__anchor" href="#${id}">
              <span>${rawTitle}</span>
              <span class="o-heading__glyph" aria-hidden="true">#</span>
            </a>
          </${tag}>
          <div class="o-section__body">${node.getContent() ?? ''}</div>
        </section>`;
}

export function renderAdmonition(node: Block): string {
  const name = String(node.getAttribute('name') || 'note').toLowerCase();
  const title = node.getTitle() || node.getAttribute('textlabel') || name.toUpperCase();
  return `<o-callout class="o-callout o-callout--${name}" data-variant="${name}" role="note">
          <div class="o-callout__header">
            <span class="o-callout__icon">${getCalloutIcon(name)}</span>
            <span class="o-callout__title">${title}</span>
          </div>
          <div class="o-callout__body">${node.getContent()}</div>
        </o-callout>`;
}

interface CodeHeaderInfo {
  method: string;
  endpoint: string;
  title: string;
  lang: string;
}

function renderCodeHeaderMeta({ method, endpoint, title, lang }: CodeHeaderInfo): string {
  const hasEndpoint = Boolean(method && endpoint);
  let primary: string;
  if (hasEndpoint) {
    primary = `<span class="o-code-verb o-code-verb--${method.toLowerCase()}">${escapeHtml(method.toUpperCase())}</span><span class="o-code-endpoint">${escapeHtml(endpoint)}</span>`;
  } else if (title) {
    primary = `<span class="o-code-filename">${escapeHtml(title)}</span>`;
  } else {
    primary = `<span class="o-code-lang">${escapeHtml(lang === 'plaintext' ? 'text' : lang)}</span>`;
  }
  const showLangBadge = (title || hasEndpoint) && lang !== 'plaintext';
  return `${primary}
              ${showLangBadge ? `<span class="o-code-badge">${escapeHtml(lang)}</span>` : ''}`;
}

function renderCopyButton(code: string): string {
  return `<o-copy-btn class="o-copy-btn" data-code="${encodeURIComponent(code)}">
              <button type="button" class="o-copy-btn__trigger" aria-label="Copy code to clipboard" title="Copy code">
                ${COPY_ICON}
                ${CHECK_ICON}
              </button>
            </o-copy-btn>`;
}

export function renderListing(node: Block, ctx: RenderContext): string {
  const rawLang = String(node.getAttribute('language') || 'plaintext').toLowerCase();
  const title = node.getTitle() || node.getAttribute('filename') || '';
  const method = node.getAttribute('method') || '';
  const endpoint = node.getAttribute('endpoint') || '';
  // `getSource()` is the raw text, not HTML-escaped; Shiki and the copy button escape/encode it themselves.
  const rawCode = String(node.getSource() || '');
  // As in Asciidoctor, trailing `<1>` markers are callouts only when a callout list follows the block.
  // Otherwise they stay code, so `type A = Foo<1>` is not mistaken for a callout.
  const siblings: AbstractBlock[] = (node.getParent() as AbstractBlock).getBlocks();
  const hasCalloutList = siblings[siblings.indexOf(node) + 1]?.getContext() === 'colist';
  // Callout markers are shown as badges, so the highlighted and copied code excludes them.
  const { code, callouts } = hasCalloutList
    ? extractCallouts(rawCode)
    : { code: unescapeCalloutMarkers(rawCode), callouts: new Map<number, number[]>() };
  // Converting the block registers its callouts with Asciidoctor, which the following callout list
  // needs to resolve its numbers. The output is not used; the Shiki output below replaces it.
  if (callouts.size > 0) node.getContent();

  const lang = resolveLanguage(ctx.highlighter, rawLang);
  const highlightedHtml = highlightCode(ctx.highlighter, code, lang, callouts, ctx.shikiThemes);

  return `<o-code-block class="o-code-block" data-lang="${escapeHtml(rawLang)}">
          <div class="o-code-block__header">
            <div class="o-code-block__meta">
              ${renderCodeHeaderMeta({ method, endpoint, title, lang: rawLang })}
            </div>
            ${renderCopyButton(code)}
          </div>
          <div class="o-code-block__body">${highlightedHtml}</div>
        </o-code-block>`;
}

/** Renders `[tabs]` open/example blocks; returns `undefined` for any other block so the caller can fall back. */
export function renderTabs(node: Block): string | undefined {
  const style = String(node.getStyle() || '');
  const role = String(node.getRole() || '');
  const isTabs = style === 'tabs' || role.split(/\s+/).includes('tabs');
  const blocks: AbstractBlock[] = node.getBlocks();
  if (!isTabs || blocks.length === 0) return undefined;

  const buttons = blocks.map((child, idx) => {
    const tabTitle = child.getTitle() || child.getAttribute('tab') || `Tab ${idx + 1}`;
    return `<button type="button" role="tab" class="o-tabs__tab" aria-selected="${idx === 0}" data-tab-index="${idx}">${escapeHtml(String(tabTitle))}</button>`;
  });
  const panels = blocks.map(
    (child, idx) =>
      `<div role="tabpanel" class="o-tabs__panel" data-panel-index="${idx}" ${idx === 0 ? '' : 'hidden'}>${child.convert()}</div>`,
  );
  return `<o-tabs class="o-tabs">
              <div class="o-tabs__list" role="tablist">${buttons.join('')}</div>
              <div class="o-tabs__panels">${panels.join('')}</div>
            </o-tabs>`;
}

export function renderKbd(node: Inline): string {
  const keys = (node.getAttribute('keys') || []) as string[];
  const keyElements = keys.map((key) => `<kbd class="o-kbd">${escapeHtml(key)}</kbd>`);
  return `<span class="o-kbd-group">${keyElements.join('<span class="o-kbd-plus">+</span>')}</span>`;
}

/** Inline `stem:[]` / `latexmath:[]` / `asciimath:[]`. Asciidoctor HTML-escapes the text, so decode it first. */
export function renderInlineMath(node: Inline): string {
  return renderMath(unescapeHtml(node.getText()), node.getType() as MathNotation, false);
}

/** Block `[stem]` / `[latexmath]` / `[asciimath]`, rendered in display mode. */
export function renderStemBlock(node: Block): string {
  const title = node.getTitle();
  const titleHtml = title ? `<div class="title">${title}</div>` : '';
  return `<div class="o-math-block">${titleHtml}${renderMath(node.getSource(), node.getStyle() as MathNotation, true)}</div>`;
}

function renderCheckbox(item: ListItem): string {
  if (item.getAttribute('checkbox') === undefined) return '';
  const checked = item.getAttribute('checked') !== undefined;
  const icon = checked ? CHECKBOX_CHECKED_ICON : CHECKBOX_ICON;
  return `<span class="o-checkbox" data-checked="${checked}">${icon}</span><span class="sr-only">${checked ? 'Done: ' : 'To do: '}</span>`;
}

/** `* [x]` / `* [ ]` task lists, drawn with inline SVG instead of an icon font. */
export function renderChecklist(node: List): string {
  const id = node.getId() ? ` id="${node.getId()}"` : '';
  const role = node.getRole() ? ` ${node.getRole()}` : '';
  const title = node.getTitle();
  const titleHtml = title ? `<div class="title">${title}</div>` : '';
  const items = node.getItems().map((item) => {
    const blocks = item.hasBlocks() ? (item.getContent() ?? '') : '';
    return `<li><p>${renderCheckbox(item)}${item.getText()}</p>${blocks}</li>`;
  });
  return `<div${id} class="ulist checklist${role}">${titleHtml}<ul class="checklist">${items.join('')}</ul></div>`;
}

/** `menu:File[Save As...]` rendered with an inline SVG caret instead of an icon font. */
export function renderMenu(node: Inline): string {
  const menu = String(node.getAttribute('menu'));
  const submenus = (node.getAttribute('submenus') ?? []) as string[];
  const menuitem = node.getAttribute('menuitem') as string | undefined;
  if (menuitem === undefined && submenus.length === 0) {
    return `<b class="menuref">${menu}</b>`;
  }
  const caret = `<span class="o-menu-caret" aria-hidden="true">${MENU_CARET_ICON}</span>`;
  const submenuHtml = submenus.map((submenu) => `<b class="submenu">${submenu}</b>${caret}`);
  return `<span class="menuseq"><b class="menu">${menu}</b>${caret}${submenuHtml.join('')}<b class="menuitem">${menuitem}</b></span>`;
}

/** `[mermaid]` blocks keep their source in the HTML; `<o-mermaid>` renders it in the browser. */
export function renderMermaid(node: Block): string {
  const title = node.getTitle();
  const titleHtml = title ? `<div class="title">${title}</div>` : '';
  return `<o-mermaid class="o-mermaid">${titleHtml}<pre class="o-mermaid__source">${escapeHtml(node.getSource())}</pre></o-mermaid>`;
}

/**
 * Adds the site base path to a root-relative link (`link:/guide/start[Guide]`), so authored links
 * keep working when the site is served from a sub-path. Other links are returned unchanged.
 */
export function prefixRootLink(anchorHtml: string, basePath: string): string {
  return anchorHtml.replace(
    /^(<a [^>]*?href=")(\/(?!\/)[^"]*)"/,
    (_match, head: string, path: string) => `${head}${withBase(path, basePath)}"`,
  );
}
