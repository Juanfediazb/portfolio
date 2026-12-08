const BAR = ".topbar";
const SOLID = "topbar--solid";
const ENHANCED = "topbar--enhanced";
const OPEN = "topbar--open";

export function hasScrolledPast(entry) {
  return !entry.isIntersecting;
}

export function observeScroll(bar, { doc = document, view = globalThis } = {}) {
  if (typeof view.IntersectionObserver !== "function") return null;

  const sentinel = doc.createElement("div");
  sentinel.setAttribute("aria-hidden", "true");
  sentinel.style.cssText = "position:absolute;top:0;left:0;width:1px;height:1px";
  doc.body.prepend(sentinel);

  const observer = new view.IntersectionObserver(
    ([entry]) => {
      bar.classList.toggle(SOLID, hasScrolledPast(entry));
    },
    { threshold: 0 },
  );

  observer.observe(sentinel);
  return observer;
}

export function activateMenu(bar, { doc = document, view = globalThis } = {}) {
  const button = bar.querySelector(".topbar__menu");
  const nav = bar.querySelector("nav");
  if (!button || !nav) return null;

  bar.classList.add(ENHANCED);

  const first = nav.querySelector("a");
  const isOpen = () => bar.classList.contains(OPEN);

  const setOpen = (open) => {
    bar.classList.toggle(OPEN, open);
    button.setAttribute("aria-expanded", String(open));
    doc.body.style.overflow = open ? "hidden" : "";
  };

  const open = () => {
    setOpen(true);
    if (first) first.focus();
  };

  const close = ({ focusButton = false } = {}) => {
    if (!isOpen()) return;
    setOpen(false);
    if (focusButton) button.focus();
  };

  button.addEventListener("click", () => {
    if (isOpen()) close({ focusButton: true });
    else open();
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });

  doc.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close({ focusButton: true });
  });

  if (typeof view.matchMedia === "function") {
    view.matchMedia("(min-width: 768px)").addEventListener("change", (event) => {
      if (event.matches) close();
    });
  }

  return { open, close, isOpen };
}

if (typeof document !== "undefined") {
  const bar = document.querySelector(BAR);

  if (bar) {
    observeScroll(bar);
    activateMenu(bar);
  }
}
