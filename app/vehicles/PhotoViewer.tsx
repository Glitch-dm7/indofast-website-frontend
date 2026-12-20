import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import "./photo-viewer.css";
import type { VehiclePhoto } from "./model";

const icons = {
  "Previous photo": "M15 6L9 12L15 18",
  "Next photo": "M9 6L15 12L9 18",
  "Close gallery": "M6 6L18 18M6 18L18 6",
  "Zoom out": "M5 12H19",
  "Reset zoom":
    "M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3",
  "Zoom in": "M12 5V19M5 12H19",
};
const center = { x: 0, y: 0 };
type Props = {
  photos: VehiclePhoto[];
  model: string;
  initial: number;
  onClose: () => void;
};

export function PhotoViewer({ photos, model, initial, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(initial);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState(center);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    time: number;
    origin: typeof center;
  } | null>(null);
  const [dragging, setDragging] = useState(false);
  useLayoutEffect(() => {
    const viewer = dialog.current!;
    viewer.showModal();
    return () => viewer.close();
  }, []);

  // Zoom can hide the focused arrow or disable the active zoom button.
  useLayoutEffect(() => {
    const viewer = dialog.current!;
    if (!viewer.contains(document.activeElement))
      viewer.focus({ preventScroll: true });
  }, [zoom]);

  function changeZoom(value: number) {
    const next = Math.max(1, Math.min(3, value));
    setZoom(next);
    if (next === 1) setOffset(center);
  }
  function step(direction: number) {
    setIndex(
      (current) => (current + direction + photos.length) % photos.length,
    );
    changeZoom(1);
    drag.current = null;
    setDragging(false);
  }
  function close() {
    const viewer = dialog.current!;
    if (viewer.dataset.closing) return;
    viewer.dataset.closing = "true";
    const fade = viewer.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 300,
      fill: "forwards",
    });
    fade.onfinish = () => {
      viewer.close();
      onClose();
    };
  }
  function control(
    label: keyof typeof icons,
    action: () => void,
    disabled = false,
  ) {
    return (
      <button
        type="button"
        aria-label={label}
        onClick={action}
        disabled={disabled}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={icons[label]} />
        </svg>
      </button>
    );
  }
  function move(e: PointerEvent<HTMLImageElement>) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    const limit = matchMedia("(pointer: coarse), (max-width:768px)").matches
      ? 150
      : 20;
    setOffset(
      zoom === 1
        ? { x: 0, y: Math.max(-limit, Math.min(limit, dy)) }
        : {
            x: Math.max(-1000, Math.min(1000, start.origin.x + dx)),
            y: Math.max(-2000, Math.min(2000, start.origin.y + dy)),
          },
    );
  }
  function release(e: PointerEvent<HTMLImageElement>) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (zoom > 1) return;
    setOffset(center);
    if (e.type === "pointercancel" || e.pointerType !== "touch") return;
    const dx = e.clientX - start.x,
      dy = Math.abs(e.clientY - start.y);
    if (Math.abs(dx) > Math.max(50, dy)) step(dx < 0 ? 1 : -1);
    else if (dy > 100 && (dy * 1000) / (e.timeStamp - start.time) > 300)
      close();
  }
  return (
    <dialog
      ref={dialog}
      className="photo-viewer"
      data-lenis-prevent=""
      aria-label={model + " gallery"}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && zoom === 1) close();
      }}
      onKeyDown={(e) => {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        switch (e.key) {
          case "ArrowRight":
            step(1);
            break;
          case "ArrowLeft":
            step(-1);
            break;
          case "+":
          case "=":
            changeZoom(zoom + 0.5);
            break;
          case "-":
            changeZoom(zoom - 0.5);
            break;
          case "0":
            changeZoom(1);
            break;
          default:
            return;
        }
        e.preventDefault();
      }}
    >
      <img
        key={index}
        src={photos[index].url}
        alt={photos[index].alt}
        draggable={false}
        data-dragging={dragging}
        data-zoomed={zoom > 1}
        style={{
          transform: `translate3d(${offset.x}px,${offset.y}px,0) scale(${zoom})`,
        }}
        onDoubleClick={() => changeZoom(zoom > 1 ? 1 : 2)}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            time: e.timeStamp,
            origin: offset,
          };
          setDragging(true);
        }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
      />
      <div className="viewer-close">{control("Close gallery", close)}</div>
      {photos.length > 1 && zoom === 1 && (
        <div className="viewer-arrows">
          {control("Previous photo", () => step(-1))}
          {control("Next photo", () => step(1))}
        </div>
      )}
      <div className="viewer-zoom">
        {control("Zoom out", () => changeZoom(zoom - 0.5), zoom === 1)}
        {control("Reset zoom", () => changeZoom(1), zoom === 1)}
        {control("Zoom in", () => changeZoom(zoom + 0.5), zoom === 3)}
      </div>
    </dialog>
  );
}
