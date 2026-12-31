import barcelonaKit from "../../assets/camisas/barcelona-kit.png";
import flamengoBranca from "../../assets/camisas/flamengo-branca.png";
import flamengoTreino from "../../assets/camisas/flamengo-treino.png";
import internacional from "../../assets/camisas/internacional.png";
import palmeiras from "../../assets/camisas/palmeiras.png";
import saoPaulo from "../../assets/camisas/sao-paulo.png";
import vasco from "../../assets/camisas/vasco.png";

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
    priceCents: 19990,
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
    badge: "Conjunto",
  },
  {
    id: "flamengo-treino",
    team: "Flamengo",
    country: "Brasil",
    name: "Conjunto de treino do Flamengo",
    type: "training",
    typeLabel: "Treino · Regata + short",
    image: flamengoTreino,
    alt: "Regata e short de treino do Flamengo",
    priceCents: 24990,
    sizes: availableSizes,
    badge: "Treino",
  },
  shirt("vasco", "Vasco", vasco, "Brasil"),
  shirt("internacional", "Internacional", internacional, "Brasil"),
];

// A ordem corresponde às cinco fotos em assets/banners/modelos.png.
const featuredIds = ["flamengo-branca", "sao-paulo", "palmeiras", "vasco", "internacional"];
export const featured = featuredIds.map(id => {
  const product = products.find(item => item.id === id);
  if (!product) throw new Error(`Destaque não encontrado: ${id}`);
  return product;
});
