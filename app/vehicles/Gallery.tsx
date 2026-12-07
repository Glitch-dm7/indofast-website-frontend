"use client";
import type { Vehicle } from "./model";
export function Gallery({ vehicle }: { vehicle: Vehicle }) {
  const photos = vehicle.photos.length ? vehicle.photos : [vehicle.cover];
  return (
    <div
      key={vehicle.slug}
      className="vehicle-photos"
      data-motion="photo-scroll"
      role="region"
      aria-label={
        vehicle.model + " photos, scroll horizontally or use arrow keys"
      }
      tabIndex={photos.length > 1 ? 0 : undefined}
      onKeyDown={(e) => {
        if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
        e.preventDefault();
        const el = e.currentTarget;
        el.scrollBy({
          left: (el.clientWidth + 10) * (e.key === "ArrowRight" ? 1 : -1),
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      }}
    >
      {photos.map((src, i) => (
        <img
          key={src + i}
          src={src}
          alt={vehicle.model + ", view " + (i + 1) + " of " + photos.length}
          loading={i ? "lazy" : "eager"}
          draggable={false}
        />
      ))}
    </div>
  );
}
