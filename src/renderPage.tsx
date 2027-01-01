import { StrictMode, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { SilkBackground } from "./components/layout/SilkBackground";
import { ThemeProvider } from "./components/layout/StoreLayout";

export function renderPage(page: ReactElement) {
  const root = document.getElementById("root");
  if (!root) throw new Error("Elemento #root não encontrado.");

  createRoot(root).render(
    <StrictMode>
      <SilkBackground />
      <ThemeProvider>{page}</ThemeProvider>
    </StrictMode>,
  );
}
