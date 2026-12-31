import { useState, type SubmitEvent } from "react";
import { CreditCard, QrCode } from "lucide-react";
import { pixDiscountPercent } from "../data/offers";
import { formatPrice } from "../format";

interface Fields {
  name: string;
  email: string;
  payment: "" | "pix" | "card";
  installments: number;
}

type Errors = Partial<Record<keyof Fields | "cart", string>>;

export interface Order {
  number: string;
  name: string;
  paymentDescription: string;
}

interface CheckoutFormProps {
  totalCents: number;
  onConfirm: (order: Order) => void;
}

const initialFields: Fields = { name: "", email: "", payment: "", installments: 1 };
const installments = Array.from({ length: 12 }, (_, index) => index + 1);

function validate(fields: Fields, totalCents: number) {
  const errors: Errors = {};
  const required = "Preencha este campo.";

  if (!fields.name.trim()) errors.name = required;
  if (!fields.email.trim()) errors.email = required;
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
    errors.email = "Informe um e-mail válido.";
  }
  if (!fields.payment) errors.payment = required;
  if (fields.payment === "card" && !installments.includes(fields.installments)) {
    errors.installments = required;
  }
  if (totalCents === 0) errors.cart = "Adicione um produto ao carrinho antes de continuar.";

  return errors;
}

export function CheckoutForm({ totalCents, onConfirm }: CheckoutFormProps) {
  const [fields, setFields] = useState(initialFields);
  const [errors, setErrors] = useState<Errors>({});
  const isCard = fields.payment === "card";
  const discount = fields.payment === "pix" ? Math.round(totalCents * pixDiscountPercent / 100) : 0;

  function update<K extends keyof Fields>(field: K, value: Fields[K]) {
    setFields({ ...fields, [field]: value });
    setErrors({ ...errors, [field]: undefined, cart: undefined });
  }

  function installmentLabel(count: number) {
    return `${count}x de ${formatPrice(Math.round(totalCents / count))}`;
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validate(fields, totalCents);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    onConfirm({
      number: Date.now().toString().slice(-6),
      name: fields.name.trim(),
      paymentDescription: isCard
        ? `Cartão de crédito em ${installmentLabel(fields.installments)}`
        : "Pix",
    });
    setFields(initialFields);
  }

  return (
    <form id="checkout-form" noValidate onSubmit={handleSubmit}>
      <p className="shipping">Entrega <span>Grátis</span></p>
      {discount > 0 && (
        <p className="shipping">Pix ({pixDiscountPercent}% de desconto) <span>−{formatPrice(discount)}</span></p>
      )}
      <p className="order-total" aria-live="polite">
        Total <strong id="cart-total">{formatPrice(totalCents - discount)}</strong>
      </p>
      <label htmlFor="customer-name">Nome</label>
      <input
        id="customer-name"
        name="name"
        autoComplete="name"
        aria-describedby="name-error"
        aria-invalid={Boolean(errors.name)}
        required
        value={fields.name}
        onChange={(event) => update("name", event.currentTarget.value)}
      />
      <small className="field-error" id="name-error" data-error="name">{errors.name}</small>

      <label htmlFor="customer-email">E-mail</label>
      <input
        id="customer-email"
        name="email"
        type="email"
        autoComplete="email"
        aria-describedby="email-error"
        aria-invalid={Boolean(errors.email)}
        required
        value={fields.email}
        onChange={(event) => update("email", event.currentTarget.value)}
      />
      <small className="field-error" id="email-error" data-error="email">{errors.email}</small>

      <fieldset className="payment-methods" aria-describedby="payment-error" aria-invalid={Boolean(errors.payment)}>
        <legend>Forma de pagamento</legend>
        <label>
          <input type="radio" name="payment" required value="pix" checked={fields.payment === "pix"}
            onChange={() => update("payment", "pix")} />
          <span><QrCode size={18} /> Pix</span>
        </label>
        <label>
          <input type="radio" name="payment" required value="card" checked={isCard}
            onChange={() => update("payment", "card")} />
          <span><CreditCard size={18} /> Cartão de crédito</span>
        </label>
      </fieldset>
      <small className="field-error" id="payment-error" data-error="payment">{errors.payment}</small>

      <div className="installment-field" id="installment-field" hidden={!isCard}>
        <label htmlFor="installments">Parcelas</label>
        <select
          id="installments"
          name="installments"
          aria-describedby="installments-error"
          aria-invalid={Boolean(errors.installments)}
          disabled={!isCard || totalCents === 0}
          value={fields.installments}
          onChange={(event) => update("installments", Number(event.currentTarget.value))}
        >
          {installments.map((count) => (
            <option key={count} value={count}>{installmentLabel(count)} sem juros</option>
          ))}
        </select>
        <small className="payment-note">Parcelamento demonstrativo em até 12x sem juros.</small>
        <small className="field-error" id="installments-error" data-error="installments">
          {errors.installments}
        </small>
      </div>

      <button className="button-primary" type="submit">Finalizar pedido</button>
      <small className="payment-note">Simulação de compra sem cobrança.</small>
      <p
        id="checkout-message"
        className={errors.cart ? "checkout-message is-error" : "checkout-message"}
        role="status"
        aria-live="polite"
      >
        {errors.cart}
      </p>
    </form>
  );
}
