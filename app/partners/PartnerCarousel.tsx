"use client";
import { useState, useRef, useEffect, type ReactNode } from "react";
const mobileInterval = 1500;
const desktopBenefitInterval = 2500;
// Overdamped spring from the reference. Roots of m*x'' + c*x' + k*x = 0.
const mass = 1,
  damping = 40,
  stiffness = 200;
const root = Math.sqrt(damping * damping - 4 * mass * stiffness);
const slow = (-damping + root) / (2 * mass),
  fast = (-damping - root) / (2 * mass);
function remaining(t: number) {
  return (
    (fast * Math.exp(slow * t) - slow * Math.exp(fast * t)) / (fast - slow)
  );
}
export function PartnerCarousel({
  slides,
  kind,
  dots = false,
  label,
}: {
  slides: ReactNode[];
  kind: "benefits" | "gallery";
  dots?: boolean;
  label: string;
}) {
  const viewport = useRef<HTMLDivElement>(null),
    advance = useRef<(step: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const count = slides.length;
  useEffect(() => {
    const box = viewport.current!,
      track = box.querySelector<HTMLElement>(".partner-track")!,
      sample = track.firstElementChild as HTMLElement;
    if (!sample) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
      events = new AbortController(),
      options = { signal: events.signal };
    let stride = 0,
      current = 0,
      target = 0,
      origin = 0,
      start = 0,
      frame = 0,
      timer = 0,
      visible = false,
      hover = false,
      focused = false;
    function draw() {
      const offset = ((current % count) + count) % count;
      track.style.transform =
        "translate3d(" + -(count + offset) * stride + "px,0,0)";
    }
    function animate(now: number) {
      current =
        target + (origin - target) * remaining(Math.max(0, now - start) / 1000);
      if (reduced.matches || Math.abs(current - target) < 0.0005)
        current = target;
      else frame = requestAnimationFrame(animate);
      draw();
    }
    advance.current = (step) => {
      target += step;
      if (dots) setActive(((target % count) + count) % count);
      origin = current;
      start = performance.now();
      cancelAnimationFrame(frame);
      animate(start);
    };
    function sync() {
      window.clearInterval(timer);
      if (visible && !hover && !focused && !document.hidden && !reduced.matches)
        timer = window.setInterval(
          () => advance.current(1),
          kind === "benefits" && innerWidth >= 810
            ? desktopBenefitInterval
            : mobileInterval,
        );
    }
    function measure() {
      stride =
        sample.getBoundingClientRect().width +
        parseFloat(getComputedStyle(track).gap);
      draw();
    }
    measure();
    const size = new ResizeObserver(measure);
    size.observe(sample);
    const view = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    view.observe(box);
    box.addEventListener(
      "mouseenter",
      () => {
        hover = true;
        sync();
      },
      options,
    );
    box.addEventListener(
      "mouseleave",
      () => {
        hover = false;
        sync();
      },
      options,
    );
    box.addEventListener(
      "focusin",
      () => {
        focused = true;
        sync();
      },
      options,
    );
    box.addEventListener(
      "focusout",
      () => {
        focused = false;
        sync();
      },
      options,
    );
    document.addEventListener("visibilitychange", sync, options);
    reduced.addEventListener("change", sync, options);
    matchMedia("(min-width:810px)").addEventListener("change", sync, options);
    return () => {
      events.abort();
      size.disconnect();
      view.disconnect();
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
    };
  }, [count, kind, dots]);
  return (
    <div
      role="region"
      aria-label={label}
      aria-roledescription="carousel"
      ref={viewport}
      className={"partner-carousel " + kind}
      data-motion={kind + "-carousel"}
    >
      <div className="partner-track">
        {[0, 1, 2].flatMap((copy) =>
          slides.map((slide, i) => (
            <div key={copy + "-" + i} aria-hidden={copy !== 1 || undefined}>
              {slide}
            </div>
          )),
        )}
      </div>
      {dots && (
        <div className="benefit-dots">
          {slides.map((_, i) => (
            <button
              type="button"
              key={i}
              aria-label={"Show benefit " + (i + 1)}
              aria-pressed={active === i}
              onClick={() => advance.current(i - active)}
            />
          ))}
        </div>
      )}
      <div className="controls">
        {[-1, 1].map((step) => (
          <button
            type="button"
            key={step}
            aria-label={(step === 1 ? "Next " : "Previous ") + label}
            onClick={() => advance.current(step)}
          >
            {step === 1 ? "›" : "‹"}
          </button>
        ))}
      </div>
    </div>
  );
}
