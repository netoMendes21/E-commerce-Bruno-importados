import { useRef, type TouchEvent } from "react";

// Ignora gestos verticais, multitoque e a área reservada aos controles do vídeo.
export function useSwipe(step: (direction: number) => void, bottomInset = 0) {
  const start = useRef<{ x: number; y: number } | null>(null);

  function onTouchStart(event: TouchEvent) {
    start.current = null;
    const point = event.touches[0];
    if (!point || event.touches.length !== 1) return;
    if (bottomInset && point.clientY >= event.currentTarget.getBoundingClientRect().bottom - bottomInset) return;
    start.current = { x: point.clientX, y: point.clientY };
  }

  function onTouchEnd(event: TouchEvent) {
    const origin = start.current;
    start.current = null;
    const end = event.changedTouches[0];
    if (!origin || !end) return;
    const dx = end.clientX - origin.x;
    const dy = end.clientY - origin.y;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy))) step(dx < 0 ? 1 : -1);
  }

  return { onTouchStart, onTouchEnd, onTouchCancel: () => { start.current = null; } };
}
