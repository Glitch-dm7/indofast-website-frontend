"use client";

import { useEffect } from "react";
import { mountSiteMotion } from "./mountSiteMotion";

export default function SiteMotion() {
  useEffect(mountSiteMotion, []);
  return null;
}
