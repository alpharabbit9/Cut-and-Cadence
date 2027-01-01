export type Theme = "light" | "dark";

export const THEME_KEY = "cc-theme";

/**
 * Runs before first paint: applies the saved theme (or the OS preference) and
 * arms scroll reveals. If the app bundle never hydrates, reveals are disarmed
 * so no content stays hidden.
 */
export const themeBootScript = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}
if(t!=="light"&&t!=="dark"){t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}
d.dataset.theme=t;d.dataset.motion="armed";setTimeout(function(){if(!window.__ccReady)d.removeAttribute("data-motion")},4000)})();`;

const listeners = new Set<() => void>();
let running = false;

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function commitTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  listeners.forEach((listener) => listener());
}

function persistTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage can be blocked; the choice still applies to this page view.
  }
}

/**
 * Switches theme with a circle growing from the viewport's bottom-left corner.
 * `flush` must apply React updates synchronously (react-dom flushSync).
 */
export async function setTheme(theme: Theme, flush: (update: () => void) => void) {
  if (running || readTheme() === theme) return;
  persistTheme(theme);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || document.hidden || typeof document.startViewTransition !== "function") {
    commitTheme(theme);
    return;
  }

  running = true;
  const root = document.documentElement;
  const radius = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight)) + 2;
  root.style.setProperty("--theme-reveal-radius", `${radius}px`);
  root.setAttribute("data-theme-reveal", "");

  try {
    const transition = document.startViewTransition(() => flush(() => commitTheme(theme)));
    transition.ready.catch(() => undefined);
    await transition.finished;
  } catch {
    if (readTheme() !== theme) commitTheme(theme);
  } finally {
    root.removeAttribute("data-theme-reveal");
    root.style.removeProperty("--theme-reveal-radius");
    running = false;
  }
}
