"use client";

import { useSyncExternalStore } from "react";
import { getOfflineState, getServerOfflineState, subscribeOffline } from "@/lib/offline/store";

export const useOffline = () => useSyncExternalStore(subscribeOffline, getOfflineState, getServerOfflineState);
