import type { Category } from "./model";

// Presentation configuration, independent of published database records.
export const categories: Category[] = [
  { id: "e-bike", label: "E-Bike", image: "/media/vehicles/e-bike.png" },
  { id: "e-auto", label: "E-Auto", image: "/media/vehicles/e-auto.png" },
  { id: "e-loader", label: "E-Loader", image: "/media/vehicles/e-loader.png" },
  { id: "e-rickshaw", label: "E-Rickshaw", image: "/media/vehicles/e-rickshaw.png" },
  { id: "retrofit", label: "Retrofit", image: "/media/vehicles/retrofit.png" },
];
