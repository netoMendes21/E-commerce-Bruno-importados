import { useEffect, useRef, useState } from "react";

const desktop = [0, .215, .345, .432, .49, .52];
const phone = [0, .36, .61, .68, .72, .74];
const wrap = (n: number, count: number) => ((n % count) + count) % count;

// A segunda volta mantém as extremidades do arco preenchidas durante o arraste.
export function useShirtArc(count: number) {
  const stage = useRef<HTMLDivElement>(null);
  const target = useRef(0);
  const stepRef = useRef<(direction: number) => void>(() => {});
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!stage.current) return;
    const el = stage.current;
    const cards = [...el.querySelectorAll<HTMLButtonElement>(".arc-card")];
    const cursor = el.querySelector<HTMLElement>(".arc-cursor")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 767px), (max-aspect-ratio: 10/11)");
    let frame = 0, last = 0, intro = 0, position = target.current;
    let width = el.clientWidth, height = el.clientHeight;
    let pointerX = 0, pointerY = 0, sx = 0, sy = 0;
    let wheel = 0, lastWheel = -Infinity;
    let drag: { id: number; x: number; start: number; lastX: number; time: number; speed: number } | null = null;
    let moved = false;
    let visible = false;

    function render(now: number) {
      const dt = Math.min(3, (now - last) / 16.67 || 1);
      last = now;
      const instant = reduced.matches;
      const small = compact.matches;
      const xs = small ? phone : desktop;
      intro = instant ? 1 : Math.min(1, intro + .012 * dt);
      const ease = 1 - (1 - intro) ** 3;
      if (!drag) {
        position += (target.current - position) * (instant ? 1 : 1 - .89 ** dt);
        if (Math.abs(target.current - position) < .02) {
          position = target.current;
          const index = wrap(position, count);
          if (index !== current) {
            current = index;
            setIndex(index);
          }
        }
      }
      sx = instant ? 0 : sx + (pointerX - sx) * .06;
      sy = instant ? 0 : sy + (pointerY - sy) * .06;
      cards.forEach((card, i) => {
        const u = wrap(i - position + count, cards.length) - count;
        const a = Math.abs(u), side = Math.sign(u);
        const opacity = Math.min(1, a, (4.2 - a) / .8) * ease;
        const hidden = opacity < .01 || (small && a > 2.5);
        if (hidden !== card.hidden) card.hidden = hidden;
        if (hidden) return;
        const j = Math.floor(a);
        const x = side * (xs[j]! + (xs[j + 1]! - xs[j]!) * (a - j)) * width * ease;
        const scale = a < 1 ? .55 + .45 * a : 1 / (1 + .3 * (a - 1) ** 1.15);
        const depth = a < 1 ? -260 * (1 - a) : -110 * (a - 1);
        const turn = -side * (a < 1 ? 16 * a : 16 + 9 * Math.min(2, a - 1)) + sx * 10;
        const y = -(1 - scale) * height * .04;
        card.style.transform = `translate(-50%, -50%) translate(${x}px,${y}px) perspective(1300px) translateZ(${depth}px) rotateY(${turn}deg) rotateX(${-sy * 6}deg) scale(${scale * (.6 + .4 * ease)})`;
        card.style.opacity = String(opacity);
        card.style.zIndex = String(a < 1 ? 1 : Math.round(100 - 10 * a));
        card.style.filter = !small && a > 1.6 ? `blur(${(a - 1.6) * 2.4}px)` : "none";
        card.tabIndex = a <= (small ? 1 : 2) ? 0 : -1;
      });
      const moving = intro < 1 || (!drag && position !== target.current) ||
        Math.abs(pointerX - sx) + Math.abs(pointerY - sy) > .002;
      frame = !instant && moving ? requestAnimationFrame(render) : 0;
    }

    let current = wrap(position, count);
    function wake() {
      if (visible && !frame) frame = requestAnimationFrame(render);
    }
    function step(amount: number) {
      target.current += amount;
      wake();
    }
    function down(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      moved = false;
      drag = { id: event.pointerId, x: event.clientX, start: position, lastX: event.clientX, time: event.timeStamp, speed: 0 };
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "mouse" && !reduced.matches) {
        const rect = el.getBoundingClientRect();
        const x = event.clientX - rect.left, y = event.clientY - rect.top;
        pointerX = x / width - .5;
        pointerY = y / height - .5;
        cursor.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
        wake();
      }
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) el.setPointerCapture(event.pointerId);
      moved = true;
      const stride = width * (compact.matches ? .36 : .215);
      position = drag.start - dx / stride;
      drag.speed = (event.clientX - drag.lastX) / Math.max(1, event.timeStamp - drag.time);
      drag.time = event.timeStamp;
      drag.lastX = event.clientX;
      wake();
    }
    function end(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return;
      if (moved) {
        const flick = event.type === "pointercancel" || event.timeStamp - drag.time > 90 ? 0 : drag.speed;
        target.current = Math.round(position - Math.max(-1.5, Math.min(1.5, flick * .45)));
      }
      drag = null;
      wake();
    }
    function click(event: MouseEvent) {
      if (moved && event.detail) return;
      const card = (event.target as Element).closest<HTMLButtonElement>(".arc-card");
      if (!card) return;
      const i = cards.indexOf(card);
      target.current = Math.round(position + wrap(i - position + count, cards.length) - count);
      wake();
    }
    function scroll(event: WheelEvent) {
      if (event.ctrlKey || drag) return;
      // Mantém a rolagem normal da página ao atravessar a vitrine.
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && !el.contains(document.activeElement)) return;
      event.preventDefault();
      if (event.timeStamp - lastWheel < 260) return;
      wheel += (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 16 : 1);
      if (Math.abs(wheel) >= 60) {
        step(Math.sign(wheel));
        lastWheel = event.timeStamp;
        wheel = 0;
      }
    }
    function key(event: KeyboardEvent) {
      if (!visible || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
          (event.target instanceof Element && event.target.closest(".shirt-videos")) ||
          event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1);
      }
    }
    const observer = new ResizeObserver(() => {
      width = el.clientWidth;
      height = el.clientHeight;
      wake();
    });
    observer.observe(el);
    const inView = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) wake();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    inView.observe(el);
    const events = new AbortController();
    const options = { signal: events.signal };
    el.addEventListener("pointerdown", down, options);
    el.addEventListener("pointermove", move, options);
    el.addEventListener("pointerup", end, options);
    el.addEventListener("pointercancel", end, options);
    el.addEventListener("pointerleave", () => { pointerX = pointerY = 0; wake(); }, options);
    el.addEventListener("click", click, options);
    el.addEventListener("wheel", scroll, { ...options, passive: false });
    window.addEventListener("keydown", key, options);
    reduced.addEventListener("change", wake, options);
    stepRef.current = step;
    wake();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      inView.disconnect();
      events.abort();
    };
  }, [count]);

  return { stage, index, step: (direction: number) => stepRef.current(direction) };
}
