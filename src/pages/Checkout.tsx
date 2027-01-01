import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { CartRow } from "../components/cart/CartRow";
import { CheckoutForm } from "../components/checkout/CheckoutForm";
import { PixPayment } from "../components/checkout/PixPayment";
import { Footer, Header } from "../components/layout/StoreLayout";
import { products } from "../data/products";
import { pixRecipient } from "../data/store";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import { readPixPayment } from "../utils/pix";

export function CheckoutPage() {
  const cart = useCart();
  const params = new URLSearchParams(window.location.search);

  if (params.has("pix")) {
    const payment = readPixPayment(params, products, pixRecipient);
    return (
      <>
        <Header count={cart.count} />
        <main className="container checkout-main pix-page">
          <h1 className="section-title"><span className="slashes" />Pagamento via Pix</h1>
          <section className="order-panel">
            {payment ? (
              <>
                <p className="order-total">Total no Pix <strong>{formatPrice(payment.payable)}</strong></p>
                <p className="payment-note">Recebedor · {pixRecipient.name}</p>
                <PixPayment code={payment.code} />
                <p className="payment-note">Se já pagou, confira o comprovante antes de fazer outro Pix.</p>
              </>
            ) : (
              <p role="alert">Este Pix está indisponível. Confirme o valor e os dados com a loja pelo WhatsApp.</p>
            )}
          </section>
          <a className="back-to-store" href="colecao.html"><ArrowLeft size={18} /> Voltar à loja</a>
        </main>
        <Footer checkout />
      </>
    );
  }

  return (
    <>
      <Header checkout count={cart.count} />
      <main className="container checkout-main">
        <div className="cart-heading">
          <h1 className="section-title" id="cart-items-title"><span className="slashes" />Carrinho</h1>
          <button className="back-to-store" type="button" onClick={() => window.location.assign("colecao.html")}>
            <ArrowLeft size={18} /> Voltar à loja
          </button>
        </div>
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

          {cart.count > 0 && (
            <section className="order-panel" aria-labelledby="order-summary-title">
              <h2 id="order-summary-title">Resumo do pedido</h2>
              <CheckoutForm items={cart.items} totalCents={cart.totalCents} />
            </section>
          )}
        </div>
      </main>
      <Footer checkout />
    </>
  );
}
