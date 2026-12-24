import type { Recap, RecapBrand, RecapCard } from './types';
import { cardColours, statusText, wrapText, type RecapLabels } from './recap-model';

/** Story size (WhatsApp Status, Instagram Stories). */
export const RECAP_IMAGE_WIDTH = 1080;
export const RECAP_IMAGE_HEIGHT = 1920;

/** How long an exported image waits for the logo before drawing without it. */
const LOGO_TIMEOUT_MS = 2500;

function loadLogo(url: string | null | undefined): Promise<HTMLImageElement | null> {
  if (!url || typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), LOGO_TIMEOUT_MS);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

function font(weight: number, size: number): string {
  return `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
}

function drawLines(ctx: CanvasRenderingContext2D, lines: string[], x: number, y: number, lineHeight: number): number {
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return y + lines.length * lineHeight;
}

/**
 * Paints one recap card on a canvas context sized RECAP_IMAGE_WIDTH x RECAP_IMAGE_HEIGHT.
 * Solid colours only; the business name and status line on every card, so a shared image
 * always says whose year it is and which dates it covers.
 */
export function paintRecapCard(
  ctx: CanvasRenderingContext2D,
  recap: Recap,
  card: RecapCard,
  index: number,
  brand: RecapBrand,
  labels: RecapLabels,
  logo: HTMLImageElement | null,
): void {
  const W = RECAP_IMAGE_WIDTH;
  const H = RECAP_IMAGE_HEIGHT;
  const pad = 96;
  const max = W - pad * 2;
  const { bg, fg } = cardColours(brand.theme, index);
  const measure = (s: string) => ctx.measureText(s).width;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = fg;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  let y = pad;
  if (logo && logo.naturalWidth > 0) {
    const h = 120;
    const w = Math.min((logo.naturalWidth / logo.naturalHeight) * h, max / 2);
    ctx.drawImage(logo, pad, y, w, h);
    y += h + 32;
  }
  ctx.font = font(600, 44);
  y = drawLines(ctx, wrapText(brand.name, max, measure, 2), pad, y, 56);
  ctx.font = font(400, 34);
  ctx.globalAlpha = 0.8;
  y = drawLines(ctx, [`${recap.label} ${recap.year}`], pad, y + 8, 44);
  ctx.globalAlpha = 1;

  y = Math.max(y + 120, 560);
  ctx.font = font(600, 56);
  y = drawLines(ctx, wrapText(card.title, max, measure, 2), pad, y, 70);

  if (card.kind === 'top_list' && card.items?.length) {
    y += 48;
    card.items.forEach((it, i) => {
      ctx.font = font(700, 64);
      ctx.fillText(String(i + 1), pad, y);
      ctx.font = font(600, 56);
      const label = wrapText(it.label, max - 260, measure, 1)[0] ?? '';
      ctx.fillText(label, pad + 90, y + 4);
      ctx.font = font(400, 40);
      ctx.textAlign = 'right';
      ctx.fillText(new Intl.NumberFormat('en-KE').format(it.value), W - pad, y + 14);
      ctx.textAlign = 'left';
      y += 120;
    });
  } else {
    y += 40;
    ctx.font = font(800, card.display.length > 12 ? 120 : 168);
    y = drawLines(ctx, wrapText(card.display, max, measure, 2), pad, y, card.display.length > 12 ? 140 : 190);
    if (card.label && card.kind !== 'stat') {
      ctx.font = font(600, 60);
      y = drawLines(ctx, wrapText(card.label, max, measure, 2), pad, y + 16, 74);
    }
  }

  if (card.caption) {
    ctx.font = font(400, 46);
    drawLines(ctx, wrapText(card.caption, max, measure, 4), pad, Math.max(y + 64, 1320), 62);
  }

  ctx.font = font(400, 30);
  ctx.globalAlpha = 0.75;
  ctx.fillText(statusText(recap, labels), pad, H - pad - 40);
  ctx.globalAlpha = 1;
}

/**
 * Draws a card into a PNG. Resolves null when the browser cannot draw (no canvas, or the
 * logo tainted the canvas), so the caller can fall back to sharing the link instead.
 */
export async function renderRecapCardPng(
  recap: Recap,
  card: RecapCard,
  index: number,
  brand: RecapBrand,
  labels: RecapLabels,
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = RECAP_IMAGE_WIDTH;
  canvas.height = RECAP_IMAGE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const logo = await loadLogo(brand.logoUrl);
  const draw = (withLogo: HTMLImageElement | null) => {
    paintRecapCard(ctx, recap, card, index, brand, labels, withLogo);
    return new Promise<Blob | null>((resolve) => {
      try {
        canvas.toBlob((b) => resolve(b), 'image/png');
      } catch {
        resolve(null); // a logo without CORS headers taints the canvas
      }
    });
  };
  const blob = await draw(logo);
  return blob ?? (logo ? draw(null) : null);
}
