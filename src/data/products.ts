import barcelonaKit from "../../assets/camisas/barcelona-kit.webp";
import flamengoBranca from "../../assets/camisas/flamengo-branca.webp";
import flamengoTreino from "../../assets/camisas/flamengo-treino.webp";
import internacional from "../../assets/camisas/internacional.webp";
import palmeiras from "../../assets/camisas/palmeiras.webp";
import saoPaulo from "../../assets/camisas/sao-paulo.webp";
import vasco from "../../assets/camisas/vasco.webp";

const availableSizes = ["P", "M", "G", "GG", "2XL", "3XL"] as const;

export type Size = (typeof availableSizes)[number];
export type ProductType = "shirt" | "kit" | "training";

export interface Product {
  id: string;
  team: string;
  country: string;
  name: string;
  type: ProductType;
  typeLabel: string;
  image: string;
  alt: string;
  priceCents: number;
  sizes: readonly [Size, ...Size[]];
  badge?: string;
}

function shirt(id: string, team: string, image: string, country: string): Product {
  const name = `Camisa do ${team}`;
  return {
    id, team, name, image, country,
    alt: name,
    type: "shirt",
    typeLabel: "Camisas",
    priceCents: 14999,
    sizes: availableSizes,
  };
}

export const products: readonly Product[] = [
  {
    ...shirt("flamengo-branca", "Flamengo", flamengoBranca, "Brasil"),
    alt: "Camisa branca do Flamengo",
    badge: "Destaque",
  },
  shirt("sao-paulo", "São Paulo", saoPaulo, "Brasil"),
  shirt("palmeiras", "Palmeiras", palmeiras, "Brasil"),
  {
    id: "barcelona-kit",
    team: "Barcelona",
    country: "Espanha",
    name: "Conjunto do Barcelona",
    type: "kit",
    typeLabel: "Kits · Regata + short",
    image: barcelonaKit,
    alt: "Regata e short do Barcelona",
    priceCents: 27990,
    sizes: availableSizes,
  },
  {
    id: "flamengo-treino",
    team: "Flamengo",
    country: "Brasil",
    name: "Conjunto do Flamengo",
    type: "training",
    typeLabel: "Treino · Regata + short",
    image: flamengoTreino,
    alt: "Regata e short de treino do Flamengo",
    priceCents: 24990,
    sizes: availableSizes,
  },
  shirt("vasco", "Vasco", vasco, "Brasil"),
  shirt("internacional", "Internacional", internacional, "Brasil"),
];
