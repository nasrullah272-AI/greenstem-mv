"use client";

import { useEffect } from "react";
import { startOffline } from "@/lib/offline/store";

/** Registers the service worker and starts the status checks, once per visit. */
export default function OfflineBoot() {
  useEffect(() => startOffline(), []);
  return null;
}
