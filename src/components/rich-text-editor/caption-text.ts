/**
 * Captions and ad texts are plain text: Facebook, Instagram and TikTok show line breaks, emojis and
 * characters, and nothing else. These functions turn what people paste (a formatted answer of an
 * assistant, a Word page, markdown) and what the CaptionEditor holds into that text and back.
 *
 * Bold is dropped on purpose. The only way to show it there is to swap letters for look-alike
 * Unicode signs, and Meta's Advertising Standards (Circumventing Systems, read 2027-01-01) forbid
 * such signs in an ad text when they hide words. Screen readers and search cannot read them either.
 */

/** The parts of a DOM node the conversion reads, so it runs without a browser too. */
export interface TextSource {
  nodeType: number;
  nodeName: string;
  nodeValue: string | null;
  childNodes: ArrayLike<TextSource>;
  getAttribute?: (name: string) => string | null;
}

/** A Tiptap / ProseMirror document in JSON. */
export interface CaptionNode {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: CaptionNode[];
}

const BULLET = '\u2022 ';
const bulletLine = /^\s*\u2022\s+(.*)$/;
const numberLine = /^\s*(\d{1,3})[.)]\s+(.*)$/;

const SKIP = new Set(['STYLE', 'SCRIPT', 'HEAD', 'META', 'TITLE', 'TEMPLATE', 'NOSCRIPT', 'SVG', 'BUTTON']);
/** Blocks with space around them on the page: an empty line in a caption. */
const SPACED = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'PRE', 'UL', 'OL', 'TABLE', 'HR']);
/** Blocks that only start a new line. */
const LINES = new Set(['DIV', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'MAIN', 'LI', 'TR', 'DT', 'DD', 'FIGURE', 'FIGCAPTION']);

/** Tidies line ends and keeps at most one empty line between two blocks. */
function tidy(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+|\s+$/g, '');
}

/** The text of a formatted page or selection as a caption. */
export function captionFromHtml(root: TextSource): string {
  let out = '';
  const breakLine = (lines: number) => {
    if (!out || lines === 0) return;
    const have = /\n*$/.exec(out)![0].length;
    out = out.replace(/ +(?=\n*$)/, '') + '\n'.repeat(Math.max(0, lines - have));
  };
  const walk = (node: TextSource, mark: string | null, nested: boolean) => {
    if (node.nodeType === 3) {
      const text = (node.nodeValue ?? '').replace(/\s+/g, ' ');
      out += /(^|\s)$/.test(out) ? text.replace(/^ /, '') : text;
      return;
    }
    const name = node.nodeName.toUpperCase();
    if (SKIP.has(name)) return;
    if (name === 'BR') {
      out = out.replace(/ +$/, '') + '\n';
      return;
    }
    if (name === 'IMG') {
      // Facebook and others draw an emoji as a picture whose alt is the emoji.
      const alt = node.getAttribute?.('alt') ?? '';
      if (/\p{Extended_Pictographic}/u.test(alt) && [...alt].length <= 8) out += alt;
      return;
    }
    const list = name === 'UL' || name === 'OL';
    // A list inside a list item goes on with the next line; a paragraph inside one stays on its line.
    const gap = nested && name === 'P' ? 0 : nested && list ? 1 : SPACED.has(name) ? 2 : LINES.has(name) ? 1 : 0;
    breakLine(gap);
    if (name === 'LI') out += mark ?? BULLET;
    let n = Number(node.getAttribute?.('start') ?? 1) || 1;
    for (const child of Array.from(node.childNodes)) {
      const isItem = child.nodeName.toUpperCase() === 'LI';
      walk(child, isItem && name === 'OL' ? `${n++}. ` : null, nested || name === 'LI');
    }
    breakLine(gap);
  };
  walk(root, null, false);
  return captionFromMarkdown(out);
}

/** Markdown signs a copied answer leaves in plain text, written the way a caption shows them. */
export function captionFromMarkdown(text: string): string {
  return tidy(
    text
      // Bold and slanted letters of "fancy text" pages become letters again.
      .replace(/[\u{1D400}-\u{1D7FF}]/gu, (sign) => sign.normalize('NFKC'))
      .replace(/^[ \t]*#{1,6}[ \t]+/gm, '')
      .replace(/^([ \t]*)[*-][ \t]+(?=\S)/gm, `$1${BULLET}`)
      .replace(/(\*\*|__)(?=\S)([^\n]*?\S)\1/g, '$2')
      .replace(/(^|[\s(])\*(?=\S)([^*\n]*?\S)\*(?=$|[\s).,!?:;])/gm, '$1$2')
      .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1: $2'),
  );
}

const paragraph = (line: string): CaptionNode => (line ? { type: 'paragraph', content: [{ type: 'text', text: line }] } : { type: 'paragraph' });
const item = (line: string): CaptionNode => ({ type: 'listItem', content: [paragraph(line)] });

/** A caption as the editor's document: one paragraph for each line, lines with a bullet or a number as lists. */
export function captionToDoc(text: string): CaptionNode {
  const content: CaptionNode[] = [];
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const last = content[content.length - 1];
    const bullet = bulletLine.exec(line);
    const number = bullet ? null : numberLine.exec(line);
    if (bullet) {
      if (last?.type === 'bulletList') last.content!.push(item(bullet[1]!));
      else content.push({ type: 'bulletList', content: [item(bullet[1]!)] });
    } else if (number) {
      const n = Number(number[1]);
      const next = last?.type === 'orderedList' ? Number(last.attrs?.start ?? 1) + last.content!.length : null;
      if (n === next) last!.content!.push(item(number[2]!));
      else content.push({ type: 'orderedList', attrs: { start: n }, content: [item(number[2]!)] });
    } else {
      content.push(paragraph(line));
    }
  }
  return { type: 'doc', content };
}

function inline(node: CaptionNode): string {
  return (node.content ?? []).map((n) => (n.type === 'hardBreak' ? '\n' : (n.text ?? inline(n)))).join('');
}

function linesOf(node: CaptionNode): string[] {
  if (node.type !== 'bulletList' && node.type !== 'orderedList') return [inline(node)];
  const start = Number(node.attrs?.start ?? 1) || 1;
  return (node.content ?? []).flatMap((li, i) => {
    const mark = node.type === 'bulletList' ? BULLET : `${start + i}. `;
    const lines = (li.content ?? []).flatMap(linesOf);
    return [mark + (lines[0] ?? ''), ...lines.slice(1)];
  });
}

/** The editor's document as the text a platform gets. */
export function docToCaption(doc: CaptionNode): string {
  const text = (doc.content ?? []).flatMap(linesOf).join('\n');
  return text.trim() ? text : '';
}
