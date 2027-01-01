import { createContext, useContext, useLayoutEffect, type ReactNode } from "react";
import { ArrowUp, Moon, ShoppingBag, Sun } from "lucide-react";
import logo from "../../../assets/branding/mega-shark.webp";
import { useStoredState } from "../../hooks/useStoredState";

function parseTheme(value: string | null) {
  return value === "light" ? "light" : "dark";
}

export const ThemeContext = createContext({ isLight: false, toggleTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useStoredState("bruno-importados-theme", parseTheme, String);
  const isLight = theme === "light";

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => setTheme(isLight ? "dark" : "light");
  return <ThemeContext.Provider value={{ isLight, toggleTheme }}>{children}</ThemeContext.Provider>;
}

function ThemeToggle() {
  const { isLight, toggleTheme } = useContext(ThemeContext);
  return (
    <button
      className="icon-button"
      id="theme-toggle"
      type="button"
      aria-label={`Alternar para o tema ${isLight ? "escuro" : "claro"}`}
      onClick={toggleTheme}
    >
      {isLight ? <Moon fill="currentColor" stroke="none" /> : <Sun />}
    </button>
  );
}

function Brand({ checkout, footer = false }: { checkout: boolean; footer?: boolean }) {
  return (
    <a
      className="brand"
      href="index.html"
      aria-label={checkout ? "Voltar à loja" : "Mega Shark, início"}
    >
      <img id={footer ? "footer-logo" : "store-logo"} src={logo} alt="Mega Shark" width={82} height={82} />
    </a>
  );
}

interface HeaderProps {
  count: number;
  children?: ReactNode;
  checkout?: boolean;
}

export function Header({ count, checkout = false, children }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-main">
        <Brand checkout={checkout} />
        {children}
        <div className="header-actions">
          <ThemeToggle />
          <a
            className="icon-button cart-icon"
            href="checkout.html"
            aria-current={checkout ? "page" : undefined}
            aria-label={`Carrinho, ${count} ${count === 1 ? "item" : "itens"}`}
          >
            <ShoppingBag />
            {count > 0 && <span className="cart-count">{count > 99 ? "99+" : count}</span>}
          </a>
        </div>
      </div>
    </header>
  );
}

export function Footer({ checkout = false }: { checkout?: boolean }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-brand">
          <Brand checkout={checkout} footer />
          <small>© 2026 Mega Shark</small>
        </div>
        <small>Loja demonstrativa. Os preços são ilustrativos.</small>
        <button type="button" className="to-top" aria-label="Voltar ao topo" onClick={() => {
          if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
          document.getElementById("store-logo")?.closest("a")?.focus({ preventScroll: true });
          window.scrollTo({ top: 0 });
        }}>
          <ArrowUp aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
