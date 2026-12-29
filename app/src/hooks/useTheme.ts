import { useCallback, useEffect, useState } from "react";

type Theme = "dark" | "light";

const read = (): Theme => {
  try {
    return localStorage.getItem("vn-theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
};

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(read);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("vn-theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  return { theme, toggle };
}
