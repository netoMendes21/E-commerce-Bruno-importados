import { StrictMode, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { SilkBackground } from "./components/SilkBackground";
import logo from "../assets/branding/mega-shark.jpeg?w=246";

export function renderPage(page: ReactElement) {
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (icon) icon.href = logo;
  const root = document.getElementById("root");
  if (!root) throw new Error("Elemento #root não encontrado.");

  createRoot(root).render(
    <StrictMode>
      <SilkBackground />
      {page}
    </StrictMode>,
  );
}
