'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Eraser, Undo2 } from 'lucide-react';

export interface SignaturePadHandle {
  clear: () => void;
  undo: () => void;
  isEmpty: () => boolean;
  /** Trimmed transparent PNG data URL of the strokes, or null when nothing is drawn. */
  toDataURL: () => string | null;
}

export interface SignaturePadProps {
  /** Accessible name for the drawing area. */
  label?: string;
  disabled?: boolean;
  /** Drawing area height in CSS pixels. The width follows the container. */
  height?: number;
  /** Ink colour. Dark ink prints well on white paper. */
  penColor?: string;
  /** Show the Undo and Clear buttons under the pad. Default true. */
  showControls?: boolean;
  /** Hint shown on the empty pad. */
  placeholder?: string;
  className?: string;
  /** Called after every stroke, undo and clear with the trimmed PNG (null when empty). */
  onChange?: (dataUrl: string | null) => void;
}

interface Point {
  x: number;
  y: number;
  /** Line width at this point, in CSS pixels. */
  w: number;
}

type Stroke = Point[];

const MIN_WIDTH = 0.8;
const MAX_WIDTH = 3;
const TRIM_PADDING = 8;

function widthFor(e: { pointerType: string; pressure: number }): number {
  // Pens report real pressure. Mouse and most touch screens report 0.5 or 0, so they get a
  // steady medium line.
  if (e.pointerType === 'pen' && e.pressure > 0) {
    return MIN_WIDTH + (MAX_WIDTH - MIN_WIDTH) * Math.min(1, e.pressure);
  }
  return 2;
}

function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke, color: string) {
  if (!stroke.length) return;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (stroke.length === 1) {
    const p = stroke[0];
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.w / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Quadratic curves through the midpoints keep fast strokes smooth.
  for (let i = 1; i < stroke.length; i++) {
    const prev = stroke[i - 1];
    const cur = stroke[i];
    const before = i > 1 ? stroke[i - 2] : prev;
    const startX = (before.x + prev.x) / 2;
    const startY = (before.y + prev.y) / 2;
    const endX = (prev.x + cur.x) / 2;
    const endY = (prev.y + cur.y) / 2;
    ctx.lineWidth = (prev.w + cur.w) / 2;
    ctx.beginPath();
    ctx.moveTo(i > 1 ? startX : prev.x, i > 1 ? startY : prev.y);
    ctx.quadraticCurveTo(prev.x, prev.y, i === stroke.length - 1 ? cur.x : endX, i === stroke.length - 1 ? cur.y : endY);
    ctx.stroke();
  }
}

/** Renders the strokes onto a fresh canvas cropped to their bounds, at device resolution. */
function exportTrimmed(strokes: Stroke[], color: string): string | null {
  if (typeof document === 'undefined') return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const stroke of strokes) {
    for (const p of stroke) {
      const r = p.w / 2;
      minX = Math.min(minX, p.x - r);
      minY = Math.min(minY, p.y - r);
      maxX = Math.max(maxX, p.x + r);
      maxY = Math.max(maxY, p.y + r);
    }
  }
  if (!Number.isFinite(minX)) return null;
  const scale = Math.max(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
  const left = minX - TRIM_PADDING;
  const top = minY - TRIM_PADDING;
  const width = maxX - minX + TRIM_PADDING * 2;
  const height = maxY - minY + TRIM_PADDING * 2;
  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.ceil(width * scale));
  out.height = Math.max(1, Math.ceil(height * scale));
  const ctx = out.getContext('2d');
  if (!ctx) return null;
  ctx.scale(scale, scale);
  ctx.translate(-left, -top);
  for (const stroke of strokes) drawStroke(ctx, stroke, color);
  return out.toDataURL('image/png');
}

/**
 * A signature drawing area built on pointer events, so mouse, finger and stylus all work.
 * Strokes are kept as points, so resizing the window redraws them sharply and Undo removes
 * the last stroke. Export crops the empty margin and keeps the background transparent.
 */
export const SignaturePad = forwardRef<SignaturePadHandle, SignaturePadProps>(function SignaturePad(
  {
    label = 'Signature',
    disabled = false,
    height = 180,
    penColor = '#0f172a',
    showControls = true,
    placeholder = 'Sign above the line',
    className,
    onChange,
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const activeRef = useRef<{ id: number; stroke: Stroke } | null>(null);
  const onChangeRef = useRef(onChange);
  const [empty, setEmpty] = useState(true);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, canvas.width / ratio, canvas.height / ratio);
    for (const stroke of strokesRef.current) drawStroke(ctx, stroke, penColor);
  }, [penColor]);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const w = Math.round(canvas.offsetWidth * ratio);
    const h = Math.round(canvas.offsetHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    redraw();
  }, [redraw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    resize();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }
    const observer = new ResizeObserver(() => resize());
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [resize]);

  const emit = useCallback(() => {
    const isEmpty = strokesRef.current.length === 0;
    setEmpty(isEmpty);
    onChangeRef.current?.(isEmpty ? null : exportTrimmed(strokesRef.current, penColor));
  }, [penColor]);

  const pointFrom = (e: { clientX: number; clientY: number; pointerType: string; pressure: number }): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, w: widthFor(e) };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (disabled || activeRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    const p = pointFrom(e);
    if (!p) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const stroke: Stroke = [p];
    activeRef.current = { id: e.pointerId, stroke };
    strokesRef.current = [...strokesRef.current, stroke];
    redraw();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const active = activeRef.current;
    if (!active || active.id !== e.pointerId) return;
    e.preventDefault();
    const native = e.nativeEvent;
    const events =
      typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : [];
    for (const ev of events.length ? events : [native]) {
      const p = pointFrom(ev);
      if (p) active.stroke.push(p);
    }
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    // Redraw only the tail of the live stroke; a full redraw happens on resize and undo.
    drawStroke(ctx, active.stroke.slice(-(events.length || 1) - 2), penColor);
  };

  const finishStroke = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const active = activeRef.current;
    if (!active || active.id !== e.pointerId) return;
    activeRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    redraw();
    emit();
  };

  const clear = useCallback(() => {
    strokesRef.current = [];
    activeRef.current = null;
    redraw();
    emit();
  }, [redraw, emit]);

  const undo = useCallback(() => {
    if (!strokesRef.current.length) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    redraw();
    emit();
  }, [redraw, emit]);

  useImperativeHandle(
    ref,
    () => ({
      clear,
      undo,
      isEmpty: () => strokesRef.current.length === 0,
      toDataURL: () =>
        strokesRef.current.length ? exportTrimmed(strokesRef.current, penColor) : null,
    }),
    [clear, undo, penColor],
  );

  const buttonClass =
    'inline-flex items-center gap-1 rounded-md border border-input bg-background px-2.5 py-1 text-xs font-medium hover:bg-accent disabled:pointer-events-none disabled:opacity-50';

  return (
    <div className={className ?? 'space-y-2'}>
      <div
        className={`relative rounded-md border border-dashed border-gray-300 bg-white ${
          disabled ? 'cursor-not-allowed opacity-60' : ''
        }`}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${label}. Sign with a mouse, finger or stylus.`}
          aria-disabled={disabled}
          className="block w-full touch-none select-none"
          style={{ height, cursor: disabled ? 'not-allowed' : 'crosshair' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onLostPointerCapture={finishStroke}
        />
        <div className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-gray-200" />
        {empty && (
          <span className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs text-gray-400">
            {placeholder}
          </span>
        )}
      </div>
      {showControls && (
        <div className="flex items-center justify-end gap-2">
          <button type="button" className={buttonClass} onClick={undo} disabled={disabled || empty}>
            <Undo2 className="h-3.5 w-3.5" aria-hidden />
            Undo
          </button>
          <button type="button" className={buttonClass} onClick={clear} disabled={disabled || empty}>
            <Eraser className="h-3.5 w-3.5" aria-hidden />
            Clear
          </button>
        </div>
      )}
    </div>
  );
});
