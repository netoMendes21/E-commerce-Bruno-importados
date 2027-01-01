import { ArrowDownUp, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { countries, filterCatalog, teamsForCountry, type CatalogFilters } from "../../utils/catalog";
import type { ShowcaseProps } from "../../pages/Collection";
import ProductGallery from "./ProductGallery";
import "../../../css/catalog.css";

interface CatalogResultsProps extends ShowcaseProps {
  home: boolean;
  filters: CatalogFilters;
  onChange: (filters: CatalogFilters) => void;
  onClear: () => void;
}

export default function CatalogResults({
  home, filters, onChange, onClear, favorites, addToCart,
}: CatalogResultsProps) {
  const { country, team, sort, query, onlyFavorites, category } = filters;
  const { items, groupByCountry } = filterCatalog(filters, favorites.ids);
  const count = items.length;
  const search = query.trim();
  const title = onlyFavorites ? "Favoritos" : search || team ? "Resultados" : "Nossa coleção";
  const Heading = home ? "h2" : "h1";

  return (
    <>
      <div className="collection-heading">
        <Heading className="section-title" id="collection-title"><span className="slashes" />{title}</Heading>
        <span id="result-count" role="status">
          {count} {count === 1 ? "produto" : "produtos"}
        </span>
        {!home && (
          <div className="filters">
            <label className="select-control">
              <SlidersHorizontal size={17} />
              <select aria-label="Filtrar por time" value={team} onChange={(event) => onChange({ ...filters, team: event.currentTarget.value })}>
                <option value="">Todos os times</option>
                {teamsForCountry(country).map((name) => <option key={name}>{name}</option>)}
              </select>
              <ChevronDown size={16} />
            </label>
            <label className="select-control">
              <ArrowDownUp size={17} />
              <select aria-label="Ordenar produtos" value={sort} onChange={(event) => onChange({ ...filters, sort: event.currentTarget.value })}>
                <option value="">Ordenar por</option>
                <option value="asc">Menor preço</option>
                <option value="desc">Maior preço</option>
                <option value="az">Nome A–Z</option>
                <option value="za">Nome Z–A</option>
              </select>
              <ChevronDown size={16} />
            </label>
          </div>
        )}
      </div>
      {!home && (
        <div className="countries" role="group" aria-label="Filtrar por país">
          {["", ...countries].map(name => (
            <button key={name} type="button" aria-pressed={country === name}
              onClick={() => onChange({ ...filters, country: name, team: "" })}>
              {name || "Todos os países"}
            </button>
          ))}
        </div>
      )}
      {(search || country || team || onlyFavorites || sort) && (
        <button className="clear-filters" type="button" onClick={onClear}>
          <X size={15} /> {home ? "Voltar aos destaques" : onlyFavorites ? "Ver todos" : "Limpar filtros"}
        </button>
      )}
      <ProductGallery
        category={category}
        onCategoryChange={home ? undefined : category => onChange({ ...filters, category })}
        groupByCountry={groupByCountry}
        items={items}
        favoriteIds={favorites.ids}
        onFavorite={favorites.toggle}
        onAdd={addToCart}
        emptyMessage={onlyFavorites && !favorites.ids.length
          ? "Toque no coração de uma peça para salvá-la aqui."
          : "Nenhum produto encontrado. Tente outra busca."}
      />
    </>
  );
}
