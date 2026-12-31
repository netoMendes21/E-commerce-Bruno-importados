import { useEffect, useRef, useState, type ComponentType } from "react";
import { ArrowDownUp, ArrowRight, ChevronDown, Heart, Search, SlidersHorizontal, X } from "lucide-react";
import { CategoryTabs, ProjectGalleryLine, type Category } from "../components/ProjectGalleryLine";
import { Footer, Header } from "../components/StoreLayout";
import { Promotions } from "../components/Storefront";
import { products } from "../data/products";
import { CartToast, useShopping } from "../components/Shopping";
import { useFavorites } from "../hooks/useFavorites";

const countries = [...new Set(products.map(item => item.country))].sort((a, b) => a.localeCompare(b, "pt-BR"));
const teams = [...new Set(products.map((item) => item.team))].sort((a, b) => a.localeCompare(b, "pt-BR"));

function normalize(text: string) {
  return text.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const catalog = products.map((product) => ({
  product,
  searchable: normalize([product.name, product.country, product.typeLabel, product.alt].join(" ")),
}));

export interface ShowcaseProps {
  favorites: ReturnType<typeof useFavorites>;
  addToCart: ReturnType<typeof useShopping>["addToCart"];
}

interface CollectionProps {
  Banner?: ComponentType<{ onExplore: () => void }>;
  Showcase?: ComponentType<ShowcaseProps>;
}

export function CollectionPage({ Banner, Showcase }: CollectionProps) {
  const { cart, added, addToCart } = useShopping();
  const favorites = useFavorites();
  const [category, setCategory] = useState<Category>("all");
  const [onlyFavorites, setOnlyFavorites] = useState(() => new URLSearchParams(location.search).has("favoritos"));
  const [country, setCountry] = useState("");
  const [query, setQuery] = useState("");
  const [team, setTeam] = useState("");
  const [sort, setSort] = useState("");
  const collection = useRef<HTMLElement>(null);

  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: "instant" });
  }, []);

  function chooseSection(favoritesOnly = false) {
    setOnlyFavorites(favoritesOnly);
    setSort("");
    setCategory("all");
    setTeam("");
    setCountry("");
    setQuery("");
  }

  const search = normalize(query.trim());
  const visible = catalog.filter(({ product, searchable }) => {
    if (country && product.country !== country) return false;
    if (team && product.team !== team) return false;
    if (onlyFavorites && !favorites.ids.includes(product.id)) return false;
    if (category !== "all" && product.type !== category) return false;
    return searchable.includes(search);
  });

  const direction = sort === "asc" ? 1 : sort === "desc" ? -1 : 0;
  visible.sort(({ product: a }, { product: b }) =>
    a.country.localeCompare(b.country, "pt-BR") || direction * (a.priceCents - b.priceCents)
  );

  const highlights = Showcase && !search && !onlyFavorites;
  const title = onlyFavorites ? "Favoritos" : search || team ? "Resultados" : "Nossa coleção";
  const Heading = Banner ? "h2" : "h1";
  const count = visible.length;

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
              setQuery(event.currentTarget.value);
            }}
          />
        </form>
      </Header>
      <main>
        {Banner && <Banner onExplore={() => chooseSection()} />}
        <section
          id="colecao"
          ref={collection}
          className={highlights ? "featured-section" : "container collection"}
          aria-labelledby={highlights ? undefined : "collection-title"}
        >
          {highlights ? (
            <>
              <Showcase favorites={favorites} addToCart={addToCart} />
              <a className="button-primary collection-link" href="colecao.html">
                Nossa coleção <ArrowRight size={20} />
              </a>
            </>
          ) : (
            <>
              <div className="collection-heading">
                <Heading id="collection-title"><span className="slashes" />{title}</Heading>
                <span id="result-count" role="status">
                  {count} {count === 1 ? "produto" : "produtos"}
                </span>
                {!Showcase && (
                  <div className="filters">
                    <label className="select-control">
                      <SlidersHorizontal size={17} />
                      <select aria-label="Filtrar por time" value={team} onChange={(event) => setTeam(event.currentTarget.value)}>
                        <option value="">Todos os times</option>
                        {teams.filter(name => !country || products.some(p => p.team === name && p.country === country)).map((name) => <option key={name}>{name}</option>)}
                      </select>
                      <ChevronDown size={16} />
                    </label>
                    <label className="select-control">
                      <ArrowDownUp size={17} />
                      <select aria-label="Ordenar por preço" value={sort} onChange={(event) => setSort(event.currentTarget.value)}>
                        <option value="">Ordenar por</option>
                        <option value="asc">Menor preço</option>
                        <option value="desc">Maior preço</option>
                      </select>
                      <ChevronDown size={16} />
                    </label>
                  </div>
                )}
              </div>
              {!Showcase && (
                <div className="countries" role="group" aria-label="Filtrar por país">
                  {["", ...countries].map(name => (
                    <button key={name} type="button" aria-pressed={country === name}
                      onClick={() => { setCountry(name); setTeam(""); }}>
                      {name || "Todos os países"}
                    </button>
                  ))}
                </div>
              )}
              {(search || country || team || onlyFavorites || sort) && (
                <button className="clear-filters" type="button" onClick={() => chooseSection()}>
                  <X size={15} /> {Showcase ? "Voltar aos destaques" : onlyFavorites ? "Ver todos" : "Limpar filtros"}
                </button>
              )}
              {!Showcase && <CategoryTabs category={category} onCategoryChange={setCategory} />}
              <ProjectGalleryLine
                items={visible.map(({ product }) => product)}
                favoriteIds={favorites.ids}
                onFavorite={favorites.toggle}
                onAdd={addToCart}
                emptyMessage={onlyFavorites && !favorites.ids.length
                  ? "Toque no coração de uma peça para salvá-la aqui."
                  : "Nenhum produto encontrado. Tente outra busca."}
              />
            </>
          )}
        </section>
      </main>
      <Footer />
      <CartToast added={added} />
    </>
  );
}
