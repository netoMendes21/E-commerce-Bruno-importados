import { products, type ProductType } from "../data/products";

export type Category = "all" | ProductType;

export interface CatalogFilters {
  query: string;
  onlyFavorites: boolean;
  country: string;
  team: string;
  category: Category;
  sort: string;
}

export const countries = [...new Set(products.map(item => item.country))].sort(compareNames);

function compareNames(a: string, b: string) {
  return a.localeCompare(b, "pt-BR");
}

export function teamsForCountry(country: string) {
  const matching = products.filter(product => !country || product.country === country);
  return [...new Set(matching.map(product => product.team))].sort(compareNames);
}

function normalize(text: string) {
  return text.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const catalog = products.map((product) => ({
  product,
  searchable: normalize([product.name, product.country, product.typeLabel, product.alt].join(" ")),
}));

export function filterCatalog(filters: CatalogFilters, favoriteIds: readonly string[]) {
  const { query, onlyFavorites, team, country, category, sort } = filters;
  const search = normalize(query.trim());
  const visible = catalog.filter(({ product, searchable }) => {
    if (country && product.country !== country) return false;
    if (team && product.team !== team) return false;
    if (onlyFavorites && !favoriteIds.includes(product.id)) return false;
    if (category !== "all" && product.type !== category) return false;
    return searchable.includes(search);
  });

  // A ordenação alfabética reúne os países em uma lista única.
  const alphabetical = sort === "az" || sort === "za";
  visible.sort(({ product: a }, { product: b }) => {
    if (sort === "az") return compareNames(a.name, b.name);
    if (sort === "za") return compareNames(b.name, a.name);
    if (a.country !== b.country) return compareNames(a.country, b.country);
    if (sort === "asc") return a.priceCents - b.priceCents;
    if (sort === "desc") return b.priceCents - a.priceCents;
    return 0;
  });

  return { items: visible.map(({ product }) => product), groupByCountry: !alphabetical };
}
