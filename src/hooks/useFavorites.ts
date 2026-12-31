import { products } from "../data/products";
import { useStoredState } from "./useStoredState";

function readFavorites(value: string | null): string[] {
  const ids: unknown = JSON.parse(value ?? "[]");
  if (!Array.isArray(ids)) return [];
  return products.filter(({ id }) => ids.includes(id)).map(({ id }) => id);
}

export function useFavorites() {
  const [ids, setIds] = useStoredState("mega-shark-favorites", readFavorites, JSON.stringify);

  function toggle(id: string) {
    setIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return { ids, toggle };
}
