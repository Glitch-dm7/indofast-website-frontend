"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export default function VehicleError({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <section className="vehicle-ui vehicle-error" role="alert">
      <h1>Vehicles are temporarily unavailable</h1>
      <p>
        We couldn’t load vehicle information. The service may be unavailable or
        its connection may not be configured. Please try again.
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => {
          router.refresh();
          reset();
        })}
      >
        {pending ? "Retrying…" : "Try again"}
      </button>
      <a href="/vehicles">Back to vehicles</a>
    </section>
  );
}
