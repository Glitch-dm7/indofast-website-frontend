"use client";
import { useState } from "react";
import { PhotoViewer } from "./PhotoViewer";
import type { Vehicle } from "./model";
export function Gallery({ vehicle }: { vehicle: Vehicle }) {
  const [selected, setSelected] = useState<number | null>(null);
  const photos = vehicle.photos.length
    ? vehicle.photos
    : vehicle.cover
      ? [{ url: vehicle.cover, alt: vehicle.model }]
      : [];
  return (
    <>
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
        {!photos.length && (
          <div className="vehicle-image-missing">Images unavailable</div>
        )}
        {photos.map((photo, i) => (
          <button
            type="button"
            key={photo.url + i}
            className="vehicle-photo"
            aria-haspopup="dialog"
            onClick={() => setSelected(i)}
          >
            <img
              src={photo.url}
              alt={photo.alt}
              loading={i ? "lazy" : "eager"}
              draggable={false}
            />
            <span aria-hidden="true">
              <svg
                viewBox="0 0 16 16"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <circle cx="7" cy="7" r="4.25" />
                <path d="M10 10l3.25 3.25" />
              </svg>
            </span>
          </button>
        ))}
      </div>
      {selected !== null && photos.length > 0 && (
        <PhotoViewer
          key={vehicle.slug}
          model={vehicle.model}
          photos={photos}
          initial={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
