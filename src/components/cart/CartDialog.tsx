import { useEffect, useRef } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import type { AddedItem } from "../../hooks/useShopping";
import { formatPrice } from "../../utils/format";

interface CartDialogProps {
  added: AddedItem;
  count: number;
  onDismiss: () => void;
}

export function CartDialog({ added: { product, size }, count, onDismiss }: CartDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      className="cart-dialog"
      ref={dialog}
      aria-labelledby="cart-dialog-title"
      onClose={onDismiss}
      onKeyDown={event => event.stopPropagation()}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="cart-dialog-body">
        <button type="button" className="icon-button" aria-label="Fechar" onClick={() => dialog.current?.close()}>
          <X size={20} />
        </button>
        <h2 id="cart-dialog-title"><Check size={20} /> Adicionado ao carrinho</h2>
        <div className="cart-dialog-item">
          <img src={product.image} width="86" height="86" alt="" />
          <div>
            <strong>{product.name}</strong>
            <p>Tamanho {size}</p>
            <strong>{formatPrice(product.priceCents)}</strong>
          </div>
        </div>
        <p>{count === 1 ? "1 item" : `${count} itens`} no carrinho</p>
        <a className="button-primary" href="checkout.html" onClick={() => dialog.current?.close()}>
          Ir para o carrinho <ArrowRight size={18} />
        </a>
        <button className="continue-shopping" type="button" onClick={() => dialog.current?.close()}>
          Continuar comprando
        </button>
      </div>
    </dialog>
  );
}
