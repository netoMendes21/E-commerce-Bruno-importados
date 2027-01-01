import type { Product, Size } from "../../data/products";

export function SizePicker({ product, size, onChange }: { product: Product; size: Size; onChange: (size: Size) => void }) {
  return (
    <fieldset className="size-picker">
      <legend className="sr-only">Tamanho</legend>
      {product.sizes.map((option) => (
        <label key={option}>
          <input type="radio" name={`size-${product.id}`} value={option}
            checked={size === option} onChange={() => onChange(option)} />
          <span>{option}</span>
        </label>
      ))}
    </fieldset>
  );
}
