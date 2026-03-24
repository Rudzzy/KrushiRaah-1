// Shared types for state detail pages.
// Each state file (e.g. gujarat.ts) exports a StateDetailContent matching this shape.

export interface DetailSection {
  /** Unique id — used for anchor links and image key mapping */
  id: string;
  /** Section heading */
  title: string;
  /** Body text. Use \n\n to separate paragraphs. */
  body: string;
  /** Which side the image appears on: "left" | "right" */
  imagePosition: "left" | "right";
  /** Optional image import (pass the imported module) */
  image?: string;
  /** Optional caption shown over the image */
  imageCaption?: string;
}

export interface StateDetailContent {
  stateId: string;
  heroTitle: string;
  heroSubtitle: string;
  sections: DetailSection[];
}
