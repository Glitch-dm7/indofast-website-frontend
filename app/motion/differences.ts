import { nodes } from "./nodes";
import features from "../features.json";
export function differences(signal: AbortSignal) {
  const options = nodes('[data-framer-name="FAQ-List"] [role="button"]');
  const detail = document.querySelector<HTMLElement>(
    '[data-framer-name="FAQ"] [data-framer-name="Details"]',
  )!;
  const video = detail.querySelector("video")!;
  const caption = detail.querySelector("h6")!;
  options.forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === 0));
    const activate = () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      options.forEach((item) =>
        item.setAttribute("aria-pressed", String(item === button)),
      );
      caption.textContent = features[index].description;
      video.poster = features[index].poster;
      video.src = features[index].video;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        video.play().catch(() => {});
        detail.animate([{ opacity: 0.25 }, { opacity: 1 }], {
          duration: 240,
          easing: "ease-out",
        });
      }
    };
    button.addEventListener("click", activate, { signal });
    button.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      },
      { signal },
    );
  });
  nodes(".framer-yvbjC").forEach((button) => {
    button.setAttribute("aria-expanded", "false");
    const activate = () => {
      const opened = button.classList.toggle("framer-v-s1iu5u");
      button.classList.toggle("framer-v-1g7knt1", !opened);
      button.setAttribute("aria-expanded", String(opened));
    };
    button.addEventListener("click", activate, { signal });
    button.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      },
      { signal },
    );
  });
}
