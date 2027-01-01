import assert from 'node:assert/strict';
import { test } from 'node:test';

import { captionFromHtml, captionFromMarkdown, captionToDoc, docToCaption, type TextSource } from './caption-text.ts';

/** A small stand-in of the DOM: el('p', 'text', el('b', 'bold')). */
function el(name: string, ...children: (TextSource | string)[]): TextSource {
  return { nodeType: 1, nodeName: name.toUpperCase(), nodeValue: null, childNodes: children.map((c) => (typeof c === 'string' ? text(c) : c)), getAttribute: () => null };
}
const text = (value: string): TextSource => ({ nodeType: 3, nodeName: '#text', nodeValue: value, childNodes: [] });
const img = (alt: string): TextSource => ({ nodeType: 1, nodeName: 'IMG', nodeValue: null, childNodes: [], getAttribute: (n) => (n === 'alt' ? alt : null) });

test('a formatted answer keeps its paragraphs, lists and emojis, and loses bold and buttons', () => {
  const page = el(
    'div',
    el('p', el('b', 'NAIROBI:'), ' Ready to upgrade your daily health? 💙'),
    el('p', 'With a light lemon flavor so there is ', el('strong', 'no fishy aftertaste.'), el('button', 'Source + 2')),
    el('ul', el('li', el('p', 'Gluten-free')), '\n  ', el('li', 'Same-day delivery')),
    el('p', 'Tap below', el('br'), 'and order'),
  );
  assert.equal(
    captionFromHtml(page),
    'NAIROBI: Ready to upgrade your daily health? 💙\n\nWith a light lemon flavor so there is no fishy aftertaste.\n\n\u2022 Gluten-free\n\u2022 Same-day delivery\n\nTap below\nand order',
  );
});

test('numbered lists count, nested lists go on, emoji pictures stay, other pictures go', () => {
  const page = el('div', el('ol', el('li', 'First', el('ul', el('li', 'inside'))), el('li', 'Second')), el('div', img('✅'), ' Done', img('Company logo')));
  assert.equal(captionFromHtml(page), '1. First\n\u2022 inside\n2. Second\n\n✅ Done');
});

test('text in one line of HTML with its own line breaks is one line', () => {
  assert.equal(captionFromHtml(el('div', el('span', 'one\n   two'), ' ', el('span', 'three'))), 'one two three');
});

test('markdown signs of a copied answer are written the way a caption shows them', () => {
  assert.equal(
    captionFromMarkdown('### Option 1\n**Pure** fish oil, *light* lemon.   \n\n\n\n* Gluten-free\n- Same-day\n[Order](https://example.com/a)'),
    'Option 1\nPure fish oil, light lemon.\n\n\u2022 Gluten-free\n\u2022 Same-day\nOrder: https://example.com/a',
  );
  assert.equal(captionFromMarkdown('\u{1D40F}\u{1D42E}\u{1D42B}\u{1D41E} oil'), 'Pure oil');
  // Stars and dashes that are no formatting stay.
  assert.equal(captionFromMarkdown('5 * 3 = 15, open 8-5, rated 5*'), '5 * 3 = 15, open 8-5, rated 5*');
});

test('a caption goes through the editor unchanged', () => {
  for (const caption of [
    'One line',
    'Line one\nLine two\n\nAfter an empty line',
    '✅ Supports\n✅ Gluten-free\n\n#nairobi #omega3',
    'Why:\n\u2022 one\n\u2022 two\nThen:\n1. first\n2. second',
    '3. starts at three\n4. four\n\n1. again',
    '- a dash stays a dash',
  ]) {
    assert.equal(docToCaption(captionToDoc(caption)), caption);
  }
  assert.equal(docToCaption(captionToDoc('')), '');
});

test('line breaks inside a paragraph and in list items are kept', () => {
  const doc = {
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'a' }, { type: 'hardBreak' }, { type: 'text', text: 'b' }] },
      { type: 'bulletList', content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'c' }] }, { type: 'bulletList', content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'd' }] }] }] }] }] },
    ],
  };
  assert.equal(docToCaption(doc), 'a\nb\n\u2022 c\n\u2022 d');
});
