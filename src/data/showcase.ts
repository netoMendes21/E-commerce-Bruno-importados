import { products } from "./products";

const models = import.meta.glob<string>("../../assets/modelos/modelos-*.webp", {
  eager: true, query: "?url", import: "default",
});

// Cada chave é o id do produto. A ordem dos contornos define a ordem no provador.
// Contornos das fotos de 500 × 500, usados apenas no arco do provador.
const silhouettes: Record<string, string> = {
  "flamengo-branca": `M28 126 Q40 121 68 116 L94 106 99 100 Q115 98 143 77 L191 43 201 38
    Q211 52 284 50 L302 41 311 44 Q346 72 401 97 L407 102 418 103 421 107 464 119 474 124
    Q452 172 448 198 Q385 182 375 197 Q381 240 375 301 Q371 348 386 444 Q267 476 109 441
    Q133 350 136 202 Q134 184 111 189 Q96 195 54 191 Q43 151 28 126Z`,
  "sao-paulo": `M22 133 L32 124 132 69 Q152 61 177 54 L183 57 197 35 295 33 309 55
    Q320 50 368 69 L463 127 475 137 Q452 165 425 213 L411 207 370 170
    Q393 211 393 241 Q397 358 406 455 Q265 476 100 458 Q109 360 110 224 L118 185
    Q102 203 67 209 Q48 168 22 133Z`,
  palmeiras: `M21 142 L35 133 44 133 115 86 118 80 Q145 62 184 50 L206 38 Q255 54 286 37
    L317 50 Q353 54 368 69 Q435 124 475 145 Q453 184 423 224 Q412 222 390 194
    Q373 297 390 367 Q404 427 401 449 L375 465 112 465 87 455 Q93 430 108 397
    Q117 249 104 197 Q79 218 67 220 L51 206 Q26 164 21 142Z`,
  vasco: `M39 167 L132 90 Q147 82 199 66 L209 59 Q221 67 245 67 Q274 67 286 58 L301 66
    Q354 80 368 91 L459 165 Q434 193 408 230 L385 214 384 351 387 439 Q258 444 113 439
    L115 350 114 215 91 232 Q70 201 39 167Z`,
  internacional: `M26 145 L88 121 97 115 Q161 89 197 58 L211 74 271 80 290 69 297 57
    Q324 78 399 114 L473 154 431 223 388 201 Q383 199 381 210 Q371 288 385 442
    Q164 434 104 437 Q120 325 118 248 L111 199 60 221 Q47 181 26 145Z`,
};

export const featured = Object.entries(silhouettes).map(([id, silhouette]) => {
  const product = products.find(item => item.id === id);
  const model = models[`../../assets/modelos/modelos-${id}.webp`];
  if (!product || !model) throw new Error(`Confira o produto e a foto do provador para "${id}".`);
  return { product, model, silhouette };
});
