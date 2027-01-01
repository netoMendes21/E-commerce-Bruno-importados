import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { clips } from "../../data/videos";
import { useSwipe } from "../../hooks/useSwipe";
import "../../../css/videos.css";

// SyncScrollSlider adaptado para uma faixa de vídeos verticais e capas individuais.
// https://framer.com/m/SyncScrollSlider-eS7UAJ.js@IOaStVv7mtw7qIfa6qiM
export default function SyncScrollSlider() {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const slot = useRef<HTMLSpanElement>(null);
  const viewer = useRef<HTMLDivElement>(null);
  const swipe = useSwipe(step, 64);
  const [manual, setManual] = useState(false);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [inView, setInView] = useState(false);
  const [video] = useState(() => document.createElement("video"));
  const current = clips[index]!;
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 0.8", "end 0.1"] });
  const shift = useTransform(scrollYProgress, [0, 0.32], [0.068, 0]);

  // O toque, o teclado ou as setas assumem o controle sem prender a rolagem vertical.
  useMotionValueEvent(shift, "change", value => {
    const row = track.current;
    if (row && !reduced && !manual && !open) row.scrollLeft = value * row.scrollWidth;
  });

  useEffect(() => {
    setInView(false);
    const observer = new IntersectionObserver(([entry]) => {
      setInView((entry?.intersectionRatio ?? 0) >= 0.55);
    }, { threshold: 0.55 });
    observer.observe(slot.current!);
    return () => observer.disconnect();
  }, [index]);

  useEffect(() => () => {
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.remove();
  }, [video]);

  // Um único player passa da faixa para o diálogo sem reiniciar o mesmo vídeo.
  useLayoutEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const preview = inView && !reduced && !saveData;
    if (!open && !preview) {
      video.pause();
      video.remove();
      return;
    }
    if (video.dataset.clip !== current.id) {
      video.dataset.clip = current.id;
      video.poster = current.poster;
      video.src = video.canPlayType('video/webm; codecs="vp9, opus"') ? current.webm : current.mp4;
      video.muted = true;
    }
    video.playsInline = true;
    video.controls = open;
    if (!open) video.muted = true;
    const host = open ? viewer.current : slot.current;
    if (host && video.parentElement !== host) host.appendChild(video);
    const play = () => {
      if (!document.hidden && (open || !video.ended)) void video.play().catch(() => {});
    };
    let resume = false;
    const onVisibility = () => {
      if (document.hidden) {
        resume = !video.paused;
        video.pause();
      } else if (resume) play();
    };
    const onError = () => {
      if (video.getAttribute("src") === current.webm) {
        video.src = current.mp4;
        play();
      }
    };
    play();
    video.addEventListener("error", onError);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      video.removeEventListener("error", onError);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [video, current, open, inView, reduced]);

  function step(direction: number) {
    setIndex(i => (i + direction + clips.length) % clips.length);
  }

  function slide(direction: number) {
    setManual(true);
    const row = track.current!;
    const stride = row.children[1]!.getBoundingClientRect().left - row.children[0]!.getBoundingClientRect().left;
    const end = row.scrollWidth - row.clientWidth;
    const next = Math.round(row.scrollLeft / stride + direction) * stride;
    const left = direction > 0 && row.scrollLeft >= end - 1 ? 0 : direction < 0 && row.scrollLeft < 1 ? end : next;
    row.scrollTo({ left, behavior: reduced ? "instant" : "smooth" });
  }

  return (
    <>
      <div className="video-track" ref={track} data-manual={manual}
        onPointerDown={() => setManual(true)}
        onFocus={() => setManual(true)}
        onWheel={event => { if (event.deltaX) setManual(true); }}>
        {clips.map((clip, i) => (
          <button type="button" key={clip.id} className="video-tile" aria-haspopup="dialog"
            aria-label={`Assistir: ${clip.team} · ${clip.color}`}
            onClick={() => { setIndex(i); setOpen(true); dialog.current?.showModal(); }}>
            <img src={clip.poster} width="432" height="768" alt="" loading="lazy" decoding="async" />
            {i === index && <span className="video-slot" ref={slot} />}
            <span className="video-play"><Play fill="currentColor" size={16} /></span>
            <span className="video-title">{clip.team}<small>{clip.color}</small></span>
          </button>
        ))}
      </div>
      <div className="video-arrows">
        <button type="button" aria-label="Rolar vídeos para a esquerda" onClick={() => slide(-1)}><ChevronLeft /></button>
        <button type="button" aria-label="Rolar vídeos para a direita" onClick={() => slide(1)}><ChevronRight /></button>
      </div>
      <dialog className="video-viewer" ref={dialog} aria-labelledby="video-caption" onClose={() => setOpen(false)}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        onKeyDown={event => {
          event.stopPropagation();
          if (event.target === video) return;
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}>
        <button className="video-close" type="button" aria-label="Fechar vídeo" onClick={() => dialog.current?.close()}><X /></button>
        <div className="video-screen" ref={viewer} {...swipe} />
        <div className="video-navigation">
          <button aria-label="Vídeo anterior" type="button" onClick={() => step(-1)}><ChevronLeft /></button>
          <div id="video-caption" aria-live="polite">{current.team} · {current.color}<small>{index + 1} / {clips.length}</small></div>
          <button aria-label="Próximo vídeo" type="button" onClick={() => step(1)}><ChevronRight /></button>
        </div>
      </dialog>
    </>
  );
}
