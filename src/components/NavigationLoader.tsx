"use client";

import { useRouter } from "@/lib/context";
import LoadingDots from "./LoadingDots";

// Chargement entre deux pages.
export default function NavigationLoader() {
  const { isNavigating } = useRouter();
  return isNavigating ? <LoadingDots /> : null;
}
