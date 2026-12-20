import { nodes } from "./nodes";
const headingSpring = {
  stiffness: 500,
  damping: 60,
  offset: 73,
  viewportThreshold: 0.5,
} as const;

export function scrollEffects(signal: AbortSignal) {
  // Original heading spring: unit mass, stiffness 500, damping 60.
  const headings = nodes("[data-rise],[data-motion=heading-spring]").map(
    (node) => ({ node, value: 0, velocity: 0 }),
  );
  let previous = performance.now();
  const benefits = document.getElementById("benefits");
  const columns = nodes("[data-scroll-rise]");
  const stepBars = nodes('[data-motion="step-progress"]');
  const fills = nodes('[data-framer-name="Progress"] > div');
  let frame = 0;
  const progress = (value: number) => Math.max(0, Math.min(1, value));
  const update = () => {
    frame = 0;
    const now = performance.now();
    const dt = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    let settling = false;
    for (const heading of headings) {
      const bounds = heading.node.parentElement!.getBoundingClientRect();
      if (!bounds.height) continue;
      const target = progress(
        (innerHeight * headingSpring.viewportThreshold - bounds.top) /
          bounds.height,
      );
      // Short integration steps keep the spring stable across frame rates.
      const steps = Math.max(1, Math.ceil(dt * 240));
      for (let i = 0; i < steps; i++) {
        heading.velocity +=
          ((headingSpring.stiffness * (target - heading.value) -
            headingSpring.damping * heading.velocity) *
            dt) /
          steps;
        heading.value += (heading.velocity * dt) / steps;
      }
      if (
        Math.abs(target - heading.value) < 0.0005 &&
        Math.abs(heading.velocity) < 0.005
      ) {
        heading.value = target;
        heading.velocity = 0;
      } else settling = true;
      heading.node.style.opacity = String(heading.value);
      heading.node.style.transform =
        "translateY(" + (1 - heading.value) * headingSpring.offset + "px)";
    }
    if (settling) frame = requestAnimationFrame(update);
    for (const bar of stepBars) {
      const rect = bar.parentElement!.getBoundingClientRect();
      bar.style.transform =
        "scaleY(" +
        progress((innerHeight * 0.5 - rect.top) / Math.max(1, rect.height)) +
        ")";
    }
    if (!benefits) return;
    const bounds = benefits.getBoundingClientRect();
    const entry = progress((innerHeight - bounds.top) / bounds.height);
    for (const column of columns) {
      column.style.transform =
        "translateY(" + (1 - entry) * Number(column.dataset.scrollRise) + "px)";
      column.style.opacity = String(0.5 + entry * 0.5);
    }
    for (const fill of fills)
      if (fill.offsetWidth) {
        const line = fill.closest(".framer-tAjkI")!.getBoundingClientRect();
        const value = progress((innerHeight * 0.5 - line.top) / line.height);
        fill.style.transform = "translateY(" + -400 * (1 - value) + "px)";
      }
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", request, { passive: true, signal });
  window.addEventListener("resize", request, { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(frame));
  return request;
}
