import { useCallback, useEffect, useRef, useState } from "react";

export function useStoredState<T>(
  key: string,
  parse: (value: string | null) => T,
  serialize: (value: T) => string,
) {
  const read = useCallback(() => {
    try {
      return parse(localStorage.getItem(key));
    } catch {
      return parse(null);
    }
  }, [key, parse]);

  const [value, setValue] = useState(read);
  const previous = useRef(value);

  useEffect(() => {
    if (Object.is(previous.current, value)) return;
    previous.current = value;
    try {
      localStorage.setItem(key, serialize(value));
    } catch {
      // A página continua funcional quando o navegador bloqueia o armazenamento.
    }
  }, [key, serialize, value]);

  useEffect(() => {
    function sync() {
      const latest = read();
      previous.current = latest;
      setValue(latest);
    }
    function onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) sync();
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) sync();
    }

    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [key, read]);

  return [value, setValue] as const;
}
