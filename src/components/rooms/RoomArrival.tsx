"use client";

import { useEffect } from "react";
import { RETURN_KEY } from "@/components/corridor/CorridorDoors";
import { turnAway } from "@/components/transitions/page-turn";

/**
 * Runs on every room page: remembers which door you came through (so the
 * corridor can walk you back out of it) and turns over the paper page left by
 * the door transition.
 */
export function RoomArrival({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      sessionStorage.setItem(RETURN_KEY, slug);
    } catch {}
    // the sheet left by the door transition turns over like a sketchbook page
    turnAway();
  }, [slug]);
  return null;
}
