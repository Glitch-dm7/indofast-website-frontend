"use client";
import { useState, useEffect, useRef } from "react";
import { description, detailUrl, type CatalogData } from "./model";
export function Catalog({ data }: { data: CatalogData }) {
  const { categories, items } = data;
  const [active, setActive] = useState(categories[0]?.id);
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function restore() {
      const id = new URLSearchParams(location.search).get("category");
      setActive(categories.find((c) => c.id === id)?.id ?? categories[0]?.id);
    }
    restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("pageshow", restore);
    };
  }, [categories]);
  useEffect(() => {
    const box = rail.current,
      btn = box?.querySelector<HTMLButtonElement>("[aria-selected=true]");
    if (box && btn)
      box.scrollTo({
        left: btn.offsetLeft - (box.clientWidth - btn.offsetWidth) / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [active]);
  function choose(id: string) {
    if (id === active) return;
    const url = new URL(location.href);
    url.searchParams.set("category", id);
    history.pushState(null, "", url);
    setActive(id);
  }
  const matches = items.filter((x) => x.category === active),
    label = categories.find((c) => c.id === active)?.label;
  return (
    <div className="vehicle-ui catalog">
      <span className="vehicle-tag">
        <img alt="" src="/media/vehicles/catalog.svg" />
        Vehicles
      </span>
      <h1>Vehicles Powered by Us</h1>
      <p>{description}</p>
      <div
        className="category-rail"
        data-motion="category-select"
        ref={rail}
        role="tablist"
        aria-label="Vehicle categories"
      >
        {categories.map((c, i) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            id={"tab-" + c.id}
            aria-controls="models"
            aria-selected={active === c.id}
            tabIndex={active === c.id ? 0 : -1}
            onClick={() => choose(c.id)}
            onKeyDown={(e) => {
              const n = categories.length;
              const j = (
                {
                  ArrowRight: (i + 1) % n,
                  ArrowLeft: (i + n - 1) % n,
                  Home: 0,
                  End: n - 1,
                } as Record<string, number>
              )[e.key];
              if (j !== undefined) {
                e.preventDefault();
                choose(categories[j].id);
                rail.current
                  ?.querySelectorAll("button")
                  [j]?.focus({ preventScroll: true });
              }
            }}
          >
            <img src={c.image} alt="" />
            {c.label}
          </button>
        ))}
      </div>
      <div id="models" role="tabpanel" aria-labelledby={"tab-" + active}>
        <div
          className="vehicle-grid"
          key={active}
          data-motion="category-results"
        >
          {matches.length ? (
            matches.map((x, i) => (
              <a key={x.slug} href={detailUrl(x.slug)}>
                <div className="vehicle-cover">
                  {x.cover ? (
                    <img
                      src={x.cover}
                      loading={i === 0 ? "eager" : "lazy"}
                      alt={x.model}
                      data-motion="card-zoom"
                    />
                  ) : (
                    <div className="vehicle-image-missing">Image unavailable</div>
                  )}
                  <span>{label}</span>
                </div>
                <p>{x.brand}</p>
                <h2>{x.model}</h2>
              </a>
            ))
          ) : (
            <p>No vehicles available in this category.</p>
          )}
        </div>
      </div>
    </div>
  );
}
