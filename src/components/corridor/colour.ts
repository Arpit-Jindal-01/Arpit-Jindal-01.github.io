/**
 * Regions of the corridor that can be coloured in. The drawing starts as
 * graphite; hovering (or tapping, or focusing) one of these washes colour into
 * that region only. Stage 2: all six doors.
 */
export const COLOUR_DOORS = new Set<string>(["work", "journey", "achievements", "about", "toolbox", "contact"]);

/** Watercolour pigments, all from the Concept 02 palette. */
export const PIGMENT = {
  wood: "#A88768",
  sun: "#E8C99B",
  terracotta: "#B7785B",
} as const;
