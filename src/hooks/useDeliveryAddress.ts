import { useEffect, useState } from "react";

export const fields = [
  { name: "cep", label: "CEP", autoComplete: "postal-code", maxLength: 9, placeholder: "00000-000" },
  { name: "number", label: "Número", autoComplete: "off", maxLength: 12, placeholder: "Nº ou S/N" },
  { name: "street", label: "Rua", autoComplete: "address-line1", maxLength: 120, placeholder: "Rua, avenida ou estrada" },
  { name: "extra", label: "Complemento", autoComplete: "address-line2", maxLength: 80, placeholder: "Apto, bloco ou referência" },
  { name: "district", label: "Bairro", autoComplete: "address-level3", maxLength: 80 },
  { name: "city", label: "Cidade", autoComplete: "address-level2", maxLength: 80 },
  { name: "uf", label: "UF", autoComplete: "address-level1", maxLength: 2 },
] as const;

type Field = typeof fields[number]["name"];
type Address = Record<Field, string>;
type Location = Pick<Address, "street" | "district" | "city" | "uf">;
const emptyLocation: Location = { street: "", district: "", city: "", uf: "" };
const initial = { cep: "", number: "", extra: "", ...emptyLocation };
const states = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");

export function errorFor(field: Field, value: string) {
  if (field === "cep" && value.length !== 9) return "Informe os 8 dígitos.";
  if (field === "uf" && !states.includes(value)) return "UF inválida.";
  if (field !== "extra" && !value.trim()) return "Campo obrigatório.";
}

export function useDeliveryAddress() {
  const [address, setAddress] = useState<Address>(initial);
  const [status, setStatus] = useState("");
  const { cep, number, street, extra, district, city, uf } = address;

  function update(field: Field, value: string) {
    if (field === "cep") {
      const formatted = value.replace(/\D/g, "").slice(0, 8).replace(/^(\d{5})(\d+)/, "$1-$2");
      if (formatted === cep) return;
      setStatus(formatted.length === 9 ? "Buscando endereço…" : "");
      setAddress(current => ({
        ...current,
        ...(current.cep.length === 9 ? emptyLocation : {}),
        cep: formatted,
      }));
    } else {
      setAddress(current => ({ ...current, [field]: field === "uf" ? value.toUpperCase() : value }));
    }
  }

  useEffect(() => {
    if (cep.length !== 9) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6000);
    let active = true;

    async function lookup() {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep.replace("-", "")}/json/`, {
          signal: controller.signal,
          referrerPolicy: "no-referrer",
        });
        if (!response.ok) throw new Error("ViaCEP indisponível");
        const data = await response.json();
        if (!active) return;
        if (data.erro) {
          setStatus("CEP não encontrado. Confira o CEP ou preencha o endereço manualmente.");
          return;
        }
        // Preserve o que o cliente já digitou enquanto a consulta estava em andamento.
        setAddress(current => current.cep !== cep ? current : {
          ...current,
          street: current.street || data.logradouro || "",
          district: current.district || data.bairro || "",
          city: current.city || data.localidade || "",
          uf: current.uf || data.uf || "",
        });
        setStatus(data.logradouro && data.bairro
          ? "Endereço encontrado. Confira os dados abaixo."
          : "Complete os campos que faltam no endereço.");
      } catch {
        if (active) setStatus("Consulta indisponível. Preencha o endereço manualmente.");
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void lookup();
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [cep]);

  const invalid = fields.find(({ name }) => errorFor(name, address[name]))?.name;
  const line = [street, number, extra, district].map(value => value.trim()).filter(Boolean).join(", ");
  const formatted = `${line} — ${city.trim()} - ${uf}, CEP ${cep}`;
  return { address, status, update, invalid, formatted };
}
