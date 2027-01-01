import { RefreshCw, Truck } from "lucide-react";
import { pixDiscountPercent } from "../../data/offers";

export function Promotions() {
  return (
    <aside className="promotions" aria-label="Vantagens da loja">
      <span><Truck /> Frete grátis<span> em qualquer pedido</span></span>
      <span><RefreshCw /> Troca<span> rápida e</span> grátis</span>
      <span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3.4" transform="rotate(45 12 12)" />
          <path d="M4 8h3l4 4q1 1 2 0l4-4h3M4 16h3l4-4q1-1 2 0l4 4h3" />
        </svg>
        {pixDiscountPercent}% OFF no Pix
      </span>
    </aside>
  );
}
