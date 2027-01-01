import { lazy, Suspense, useEffect, useRef, useState } from "react";

const SyncScrollSlider = lazy(() => import("./SyncScrollSlider"));

export function ShirtVideos() {
  const section = useRef<HTMLElement>(null);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setNearby(true);
        observer.disconnect();
      }
    }, { rootMargin: "220px 0px" });
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="shirt-videos container" id="videos" ref={section} aria-labelledby="videos-title">
      <h2 id="videos-title" className="section-title"><span className="slashes" />Olhe no detalhe</h2>
      {nearby && <Suspense fallback={null}><SyncScrollSlider /></Suspense>}
    </section>
  );
}
