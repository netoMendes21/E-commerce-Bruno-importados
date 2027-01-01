import { lazy, memo, Suspense, useState } from "react";
import { Check, Copy } from "lucide-react";

const QRCodeSVG = lazy(async () => {
  const qr = await import("qrcode.react");
  return { default: qr.QRCodeSVG };
});

// O QR só precisa ser redesenhado quando muda o código de pagamento.
export const PixPayment = memo(function PixPayment({ code }: { code: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div className="pix-payment">
      <Suspense fallback={<p role="status">Gerando QR Code…</p>}>
        <QRCodeSVG value={code} size={216} marginSize={4} level="M" role="img" aria-label="QR Code Pix" />
      </Suspense>
      <p>Confira o recebedor e o valor no aplicativo do banco antes de pagar.</p>
      <button type="button" onClick={copy} aria-live="polite">
        {status === "copied" ? <><Check size={16} /> Código copiado</> : <><Copy size={16} /> Copiar código Pix</>}
      </button>
      {status === "manual" && (
        <label>
          Selecione o código e copie manualmente.
          <input readOnly value={code} onFocus={event => event.currentTarget.select()} />
        </label>
      )}
    </div>
  );
});
