import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { products, type Product, type ProductType, type Size } from "../data/products";
import { formatPrice } from "../format";
import { ProductCard } from "./ProductCard";

// ProjectGalleryLine adaptado para o catálogo, com as ações de compra nos cards.
// https://framer.com/m/ProjectGalleryLine-QrHUnH.js@nX4gTqzJKcsC3gWrRS78
export type Category = "all" | ProductType;
const labels: Record<Category, string> = {
  all: "Todos",
  shirt: "Camisas",
  kit: "Kits",
  training: "Treino",
};
const tabs: Category[] = ["all", ...new Set(products.map(({ type }) => type))];
const easeOut = [0.16, 1, 0.3, 1] as const;

interface CategoryProps {
  category: Category;
  onCategoryChange: (category: Category) => void;
}

export function CategoryTabs({ category, onCategoryChange }: CategoryProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      id="categorias"
      className="gallery-tabs"
      role="group"
      aria-label="Filtrar por categoria"
      initial={reduced ? false : { opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.65, ease: easeOut }}
    >
      {tabs.map((tab, i) => (
        <motion.button
          type="button"
          key={tab}
          aria-pressed={category === tab}
          aria-controls="gallery-grid"
          onClick={() => onCategoryChange(tab)}
          initial={reduced ? false : { opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: i * 0.05, ease: easeOut }}
        >
          {labels[tab]}
          {category === tab && (
            <motion.span
              className="gallery-line"
              aria-hidden="true"
              layoutId={reduced ? undefined : "gallery-line"}
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
            />
          )}
        </motion.button>
      ))}
    </motion.div>
  );
}

interface GalleryProps {
  items: readonly Product[];
  favoriteIds: readonly string[];
  onFavorite: (id: string) => void;
  onAdd: (product: Product, size: Size) => void;
  emptyMessage: string;
}

export function ProjectGalleryLine({
  items, favoriteIds, onFavorite, onAdd, emptyMessage,
}: GalleryProps) {
  const reduced = useReducedMotion();
  const groups = new Map<string, Product[]>();
  for (const item of items) {
    const group = groups.get(item.country) ?? [];
    group.push(item);
    groups.set(item.country, group);
  }
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState<Product | null>(null);
  const index = preview ? items.indexOf(preview) : -1;
  const touch = useRef<{ x: number; y: number } | null>(null);

  function openPreview(product: Product) {
    setPreview(product);
    dialog.current?.showModal();
  }

  function step(direction: number) {
    if (items.length < 2) return;
    setPreview(items[(index + direction + items.length) % items.length] ?? null);
  }

  return (
    <>
      <div id="gallery-grid">
        {[...groups].map(([country, group]) => (
          <section key={country} aria-label={country} className="country-section">
            <h2>{country} <span>{group.length} {group.length === 1 ? "produto" : "produtos"}</span></h2>
            <div className="product-grid">
              <AnimatePresence mode="popLayout">
                {group.map((product, i) => (
                  <motion.div
                    key={product.id}
                    className="gallery-item"
                    layout={reduced ? false : "position"}
                    initial={reduced ? false : { opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -24px 0px" }}
                    exit={reduced ? undefined : { opacity: 0, y: 20, transition: { duration: 0.16 } }}
                    transition={{
                      duration: 0.85,
                      delay: Math.min(i, 3) * 0.09,
                      ease: easeOut,
                      layout: { duration: 0.35, ease: easeOut },
                    }}
                  >
                    <ProductCard
                      product={product}
                      favorite={favoriteIds.includes(product.id)}
                      onPreview={() => openPreview(product)}
                      onFavorite={() => onFavorite(product.id)}
                      onAdd={onAdd}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>
        ))}
      </div>
      {!items.length && <p className="empty-state" id="empty-state">{emptyMessage}</p>}

      <dialog
        ref={dialog}
        className="gallery-viewer"
        aria-labelledby="preview-caption"
        onClose={() => setPreview(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
        onTouchStart={(event) => {
          const point = event.touches[0];
          touch.current = point && event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={(event) => {
          const start = touch.current;
          const end = event.changedTouches[0];
          touch.current = null;
          if (!start || !end) return;
          const dx = end.clientX - start.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(end.clientY - start.y)) {
            step(dx < 0 ? 1 : -1);
          }
        }}
      >
        <button className="icon-button viewer-close" type="button" aria-label="Fechar imagem" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        {preview && (
          <>
            <figure>
              <motion.img
                key={preview.id}
                src={preview.image}
                alt={preview.alt}
                draggable={false}
                initial={reduced ? false : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
              />
              <figcaption id="preview-caption" aria-live="polite">
                {preview.name} <strong>{formatPrice(preview.priceCents)}</strong>
              </figcaption>
            </figure>
            {items.length > 1 && (
              <div className="viewer-navigation">
                <button className="icon-button" type="button" aria-label="Imagem anterior" onClick={() => step(-1)}>
                  <ChevronLeft />
                </button>
                <span>{index + 1} / {items.length}</span>
                <button className="icon-button" type="button" aria-label="Próxima imagem" onClick={() => step(1)}>
                  <ChevronRight />
                </button>
              </div>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
