import { useEffect, useRef } from "react";

export function SilkBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    // O fundo em CSS já está visível. Deixe o navegador pintar a loja antes de compilar o shader.
    let dispose: (() => void) | undefined;
    let active = true;
    let timer: number;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(async () => {
        try {
          const { startSilk } = await import("./silkRenderer");
          if (active) dispose = startSilk(canvas);
        } catch {
          // Sem o módulo WebGL, o fundo estático continua disponível.
        }
      }, 150);
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      dispose?.();
    };
  }, []);

  return <canvas ref={ref} className="silk-background" aria-hidden="true" />;
}
