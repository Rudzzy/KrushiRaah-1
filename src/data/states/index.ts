// Central lookup for state detail pages.
// States with dedicated files are imported here.
// States without a file automatically get placeholder content.

import type { StateDetailContent } from "./types";
import { statesData } from "../statesData";
import gujarat from "./gujarat";

// ---------------------------------------------------------------------------
// Register state files here as you create them:
// import maharashtra from "./maharashtra";
// ---------------------------------------------------------------------------
const registry: Record<string, StateDetailContent> = {
  GJ: gujarat,
  // MH: maharashtra,
};

// Placeholder generator for states that don't have a dedicated file yet
function makePlaceholder(stateId: string, stateName: string): StateDetailContent {
  return {
    stateId,
    heroTitle: stateName,
    heroSubtitle: `Discover the agricultural heritage, soil diversity, and major crops of ${stateName}.`,
    sections: [
      {
        id: "topic-1",
        title: "Topic Title — Coming Soon",
        body: "Detailed information about this topic will be added here. This section will cover the key agricultural practices, soil characteristics, and crop varieties unique to this region.",
        imagePosition: "left",
        imageCaption: "Image caption placeholder",
      },
      {
        id: "topic-2",
        title: "Topic Title — Coming Soon",
        body: "Detailed information about this topic will be added here. This section will highlight additional farming techniques, irrigation methods, and economic contributions of the state's agriculture.",
        imagePosition: "right",
        imageCaption: "Image caption placeholder",
      },
    ],
  };
}

/**
 * Get detail content for a state.
 * Returns the dedicated file's content if available, otherwise a placeholder.
 */
export function getStateDetail(stateId: string): StateDetailContent | null {
  if (registry[stateId]) return registry[stateId];
  const state = statesData.find((s) => s.id === stateId);
  if (!state) return null;
  return makePlaceholder(stateId, state.name);
}
