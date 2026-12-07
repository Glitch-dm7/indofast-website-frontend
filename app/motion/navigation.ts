import { nodes } from "./nodes";
export function navigation(signal: AbortSignal) {
  const panel = document.getElementById("partner-overlay")!;
  const toggles = nodes("[data-partner-toggle]");
  let anchor: HTMLElement | null = null;
  let timeout = 0;
  const clear = () => window.clearTimeout(timeout);
  const close = () => {
    clear();
    panel.hidden = true;
    anchor?.setAttribute("aria-expanded", "false");
    anchor = null;
  };
  const position = () => {
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    panel.style.top = rect.bottom + 17 + "px";
    panel.style.left = Math.max(8, rect.right - panel.offsetWidth) + "px";
  };
  const open = (trigger: HTMLElement) => {
    clear();
    anchor = trigger;
    trigger.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    position();
  };
  const delayedClose = () => {
    clear();
    timeout = window.setTimeout(close, 150);
  };
  for (const trigger of toggles) {
    trigger.addEventListener(
      "pointerenter",
      (e) => {
        if (e.pointerType === "mouse") open(trigger);
      },
      { signal },
    );
    trigger.addEventListener("pointerleave", delayedClose, { signal });
    trigger.addEventListener("click", () => open(trigger), { signal });
    trigger.addEventListener(
      "keydown",
      (e) => {
        if (["Enter", " ", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          open(trigger);
          panel.querySelector("a")?.focus();
        }
      },
      { signal },
    );
  }
  panel.addEventListener("pointerenter", clear, { signal });
  panel.addEventListener("pointerleave", delayedClose, { signal });
  function mobile(opened: boolean, focus: boolean) {
    document.documentElement.toggleAttribute("data-menu-open", opened);
    if (focus)
      document
        .querySelector<HTMLElement>(
          opened
            ? '[aria-label="Close navigation"]'
            : '[aria-label="Open navigation"]',
        )
        ?.focus();
  }
  for (const toggle of nodes(".framer-1cgri23")) {
    const activate = () =>
      mobile(!!toggle.closest("[data-mobile-closed]"), true);
    toggle.addEventListener("click", activate, { signal });
    toggle.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      },
      { signal },
    );
  }
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape") return;
      if (anchor) anchor.focus();
      close();
      if (document.documentElement.hasAttribute("data-menu-open"))
        mobile(false, true);
    },
    { signal },
  );
  const dismiss = (event: Event) => {
    const target = event.target as HTMLElement;
    if (anchor && !anchor.contains(target) && !panel.contains(target)) close();
  };
  document.addEventListener("pointerdown", dismiss, { signal });
  document.addEventListener("focusin", dismiss, { signal });
  window.addEventListener("scroll", position, { passive: true, signal });
  window.addEventListener("resize", close, { signal });
  signal.addEventListener("abort", () => {
    close();
    mobile(false, false);
  });
}
