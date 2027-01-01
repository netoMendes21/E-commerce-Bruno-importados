import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from "react";
import { Heart, Search } from "lucide-react";
import type { CatalogFilters } from "../utils/catalog";
import { Footer, Header } from "../components/layout/StoreLayout";
import { Promotions } from "../components/layout/Promotions";
import { CartDialog } from "../components/cart/CartDialog";
import { useShopping } from "../hooks/useShopping";
import { useFavorites } from "../hooks/useFavorites";

const CatalogResults = lazy(() => import("../components/catalog/CatalogResults"));

const initialFilters: CatalogFilters = {
  query: "", onlyFavorites: false, team: "", country: "", category: "all", sort: "",
};

export interface ShowcaseProps {
  favorites: ReturnType<typeof useFavorites>;
  addToCart: ReturnType<typeof useShopping>["addToCart"];
}

interface CollectionProps {
  Banner?: ComponentType;
  Showcase?: ComponentType<ShowcaseProps>;
}

export function CollectionPage({ Banner, Showcase }: CollectionProps) {
  const { cart, added, addToCart, dismiss } = useShopping();
  const favorites = useFavorites();
  const [filters, setFilters] = useState(() => ({
    ...initialFilters,
    onlyFavorites: new URLSearchParams(location.search).has("favoritos"),
  }));
  const { query, onlyFavorites } = filters;
  const highlights = Showcase && !query.trim() && !onlyFavorites;
  const collection = useRef<HTMLElement>(null);

  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: "instant" });
  }, []);

  function chooseSection(favoritesOnly = false) {
    setFilters({ ...initialFilters, onlyFavorites: favoritesOnly });
  }

  return (
    <>
      <Promotions />
      <Header count={cart.count}>
        <nav className="nav-bar" aria-label="Navegação principal">
          <a href={Banner ? "#inicio" : "index.html"} aria-current={Banner && !onlyFavorites ? "page" : undefined}
            onClick={() => chooseSection()}>Início</a>
          {Banner ? (
            <a href="colecao.html">Coleção</a>
          ) : (
            <a href="#colecao" aria-current={!onlyFavorites ? "page" : undefined} onClick={() => chooseSection()}>Coleção</a>
          )}
          <button
            type="button"
            aria-label="Favoritos"
            aria-pressed={onlyFavorites}
            onClick={() => {
              chooseSection(!onlyFavorites);
              collection.current?.scrollIntoView();
            }}
          >
            <Heart size={16} fill={onlyFavorites ? "currentColor" : "none"} /><span>Favoritos</span>
          </button>
        </nav>
        <form
          className="search-box"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            collection.current?.scrollIntoView();
          }}
        >
          <button type="submit" aria-label="Buscar"><Search size={19} /></button>
          <input
            type="search"
            placeholder="Buscar time"
            aria-label="Buscar time ou produto"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              if (!query && event.currentTarget.value) collection.current?.scrollIntoView();
              setFilters({ ...filters, query: event.currentTarget.value });
            }}
          />
        </form>
      </Header>
      <main>
        {Banner && <Banner />}
        <section
          id="colecao"
          ref={collection}
          className={highlights ? "featured-section" : "container collection"}
          aria-labelledby={highlights ? undefined : "collection-title"}
        >
          {highlights ? (
            <Showcase favorites={favorites} addToCart={addToCart} />
          ) : (
            <Suspense fallback={<p role="status">Carregando produtos…</p>}>
              <CatalogResults
                home={Boolean(Showcase)}
                filters={filters}
                onChange={setFilters}
                onClear={() => chooseSection()}
                favorites={favorites}
                addToCart={addToCart}
              />
            </Suspense>
          )}
        </section>
      </main>
      <Footer />
      {added && <CartDialog added={added} count={cart.count} onDismiss={dismiss} />}
    </>
  );
}
