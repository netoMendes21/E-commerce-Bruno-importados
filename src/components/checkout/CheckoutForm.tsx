import { useMemo, useState, type SubmitEvent } from "react";
import { CreditCard, QrCode } from "lucide-react";
import { PixPayment } from "./PixPayment";
import whatsappIcon from "../../../assets/branding/whatsapp.svg";
import { DeliveryAddress } from "./DeliveryAddress";
import { useDeliveryAddress } from "../../hooks/useDeliveryAddress";
import { orderMessage } from "../../utils/order";
import { pixDiscountPercent } from "../../data/offers";
import { pixRecipient, whatsappNumber } from "../../data/store";
import { formatPrice } from "../../utils/format";
import type { CartItem } from "../../hooks/useCart";
import { pixCode, pixTotal } from "../../utils/pix";

interface CheckoutFormProps {
  items: CartItem[];
  totalCents: number;
}

export function CheckoutForm({ items, totalCents }: CheckoutFormProps) {
  const [name, setName] = useState("");
  const delivery = useDeliveryAddress();
  const [submitted, setSubmitted] = useState(false);
  const missingName = submitted && !name.trim();
  const payable = pixTotal(totalCents);
  const discount = totalCents - payable;
  const code = useMemo(() => pixCode(pixRecipient, payable), [payable]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const field = name.trim() ? delivery.invalid : "name";
    if (field) {
      const input = event.currentTarget.elements.namedItem(field);
      if (input instanceof HTMLElement) {
        input.focus();
        input.scrollIntoView({ block: "center", behavior: "instant" });
      }
      return;
    }

    const message = orderMessage({
      name, address: delivery.formatted, items, totalCents, code,
    }, new URL(window.location.href));
    window.location.assign(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`);
  }

  return (
    <form id="checkout-form" noValidate onSubmit={handleSubmit}>
      <p className="shipping">Subtotal <span>{formatPrice(totalCents)}</span></p>
      <p className="shipping">Entrega <span>Grátis</span></p>
      {discount > 0 && (
        <p className="shipping discount">Desconto no Pix ({pixDiscountPercent}%) <span>−{formatPrice(discount)}</span></p>
      )}
      <p className="order-total" aria-live="polite">
        Total no Pix <strong id="cart-total">{formatPrice(payable)}</strong>
      </p>

      <label htmlFor="customer-name">Nome</label>
      <input id="customer-name" name="name" autoComplete="name" required maxLength={100}
        placeholder="Seu nome" value={name} onChange={event => setName(event.currentTarget.value)}
        aria-describedby="name-error" aria-invalid={missingName} />
      <small className="field-error" id="name-error" role="alert">{missingName && "Informe seu nome."}</small>

      <DeliveryAddress delivery={delivery} submitted={submitted} />

      <fieldset className="payment-methods">
        <legend>Forma de pagamento</legend>
        <label>
          <input type="radio" name="payment" value="pix" checked readOnly />
          <span><QrCode size={18} /> Pix</span>
        </label>
        <label>
          <input type="radio" name="payment" value="card" disabled />
          <span><CreditCard size={18} /> Cartão de crédito <small>Em breve</small></span>
        </label>
      </fieldset>
      {code && (
        <details className="pix-details">
          <summary>QR Code e Pix Copia e Cola</summary>
          <PixPayment key={code} code={code} />
        </details>
      )}
      <div className="checkout-actions">
        <span aria-hidden="true">Total no Pix<strong>{formatPrice(payable)}</strong></span>
        <button className="button-primary" type="submit">
          <img src={whatsappIcon} alt="" width="24" height="24" />
          <span>Finalizar <span className="order-word">pedido </span>via WhatsApp</span>
        </button>
      </div>
      <small className="payment-note">
        {code ? "A mensagem do WhatsApp já inclui o Pix deste pedido." :
          "Envie o pedido pelo WhatsApp para combinar o Pix e a entrega."}
      </small>
    </form>
  );
}
