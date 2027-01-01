import { fields, errorFor, type useDeliveryAddress } from "../../hooks/useDeliveryAddress";

interface DeliveryAddressProps {
  delivery: ReturnType<typeof useDeliveryAddress>;
  submitted: boolean;
}

export function DeliveryAddress({ delivery, submitted }: DeliveryAddressProps) {
  const { address, status, update } = delivery;
  return (
    <fieldset className="delivery">
      <legend>Endereço de entrega</legend>
      <p id="cep-status" role="status">{status || "Digite o CEP para buscar o endereço."}</p>
      {fields.map(field => {
        const { name, label, autoComplete, maxLength } = field;
        const error = submitted && errorFor(name, address[name]);
        return (
          <div key={name} className={`delivery-${name}`}>
            <label htmlFor={`delivery-${name}`}>{label}{name === "extra" && <span> (opcional)</span>}</label>
            <input id={`delivery-${name}`} name={name} autoComplete={autoComplete}
              inputMode={name === "cep" ? "numeric" : "text"} maxLength={maxLength}
              placeholder={"placeholder" in field ? field.placeholder : undefined}
              value={address[name]} onChange={event => update(name, event.currentTarget.value)}
              required={name !== "extra"} aria-invalid={Boolean(error)}
              aria-describedby={name === "cep" ? "cep-status cep-error" : `${name}-error`} />
            <small className="field-error" id={`${name}-error`} role="alert">{error}</small>
          </div>
        );
      })}
    </fieldset>
  );
}
