import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { FiMoon, FiSun } from "react-icons/fi";

// Controlled JSX adaptation of Magic UI's AnimatedThemeToggler.
export default function AnimatedThemeToggler({ theme, onThemeChange, duration = 400 }) {
  const active = useRef(null);
  const next = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? FiSun : FiMoon;

  useEffect(() => () => active.current?.cancel(), []);

  async function toggle(event) {
    const root = document.documentElement;
    if (root.hasAttribute("data-theme-transition")) return;
    if (!document.startViewTransition || duration <= 0 ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onThemeChange(next);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    let transition, animation;
    let applied = false;
    let cancelled = false;
    function apply() {
      if (applied || cancelled) return;
      applied = true;
      flushSync(() => onThemeChange(next));
    }

    root.setAttribute("data-theme-transition", "");
    active.current = {
      cancel() {
        cancelled = true;
        animation?.cancel();
        transition?.skipTransition();
      },
    };
    try {
      transition = document.startViewTransition(apply);
      await transition.ready;
      if (cancelled) return;
      animation = root.animate(
        { clipPath: [0, radius].map(r => `circle(${r}px at ${x}px ${y}px)`) },
        { duration, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
      );
      await animation.finished;
    } catch {
      transition?.skipTransition();
      apply();
    } finally {
      if (transition) await Promise.allSettled([transition.finished]);
      animation?.cancel();
      root.removeAttribute("data-theme-transition");
      active.current = null;
    }
  }

  return (
    <button
      type="button"
      aria-label={`Switch to ${next} mode`}
      className="flex h-11 w-10 cursor-pointer items-center justify-center rounded-full hover:bg-gray-100 dark:focus-visible:outline-blue-300 focus-visible:outline-offset-0"
      onClick={toggle}
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
