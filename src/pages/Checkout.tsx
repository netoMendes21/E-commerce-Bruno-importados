import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ShoppingBag, X } from "lucide-react";
import { CartRow } from "../components/CartRow";
import { CheckoutForm, type Order } from "../components/CheckoutForm";
import { Footer, Header } from "../components/StoreLayout";
import { useCart } from "../hooks/useCart";

export function CheckoutPage() {
  const cart = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (order) dialog.current?.showModal();
  }, [order]);

  function confirmOrder(details: Order) {
    setOrder(details);
    cart.clear();
  }

  return (
    <>
      <Header checkout count={cart.count} />
      <main className="container checkout-main">
        <a className="back-link" href="colecao.html">
          <ArrowLeft size={17} /> Continuar comprando
        </a>
        <h1 id="cart-items-title">Seu carrinho</h1>
        <div className="checkout-layout">
          <section className="cart-items" aria-labelledby="cart-items-title" aria-live="polite">
            {cart.items.map((item) => (
              <CartRow
                key={item.product.id + ":" + item.size}
                item={item}
                onQuantityChange={cart.setQuantity}
              />
            ))}
            {!cart.count && (
              <div id="cart-empty" className="empty-state">
                <ShoppingBag size={38} />
                <p>Seu carrinho está vazio.</p>
                <a href="colecao.html">Explorar coleção <ArrowRight size={17} /></a>
              </div>
            )}
          </section>

          <section className="order-panel" aria-labelledby="order-summary-title">
            <h2 id="order-summary-title">Resumo do pedido</h2>
            <CheckoutForm totalCents={cart.totalCents} onConfirm={confirmOrder} />
          </section>
        </div>

        <dialog
          ref={dialog}
          className="order-confirmation"
          id="order-confirmation"
          aria-labelledby="confirmation-title"
          aria-describedby="confirmation-details"
          onClose={() => setOrder(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <button
            className="confirmation-close"
            type="button"
            aria-label="Fechar confirmação"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
          <span className="confirmation-mark"><Check /></span>
          <h2 id="confirmation-title">Pedido registrado!</h2>
          <p id="confirmation-details">
            {order && (
              <>
                Obrigado, {order.name}! Seu pedido demonstrativo #{order.number} foi registrado.
                Forma de pagamento: {order.paymentDescription}. Nenhum pagamento foi processado.
              </>
            )}
          </p>
          <a className="button-primary" href="colecao.html">
            Voltar à loja <ArrowRight size={18} />
          </a>
        </dialog>
      </main>
      <Footer checkout />
    </>
  );
}
