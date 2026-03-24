// Gujarat — fully populated reference state.
// Copy this file as a template when adding content for other states.

import type { StateDetailContent } from "./types";

// ---------------------------------------------------------------------------
// IMAGES: Place your images in src/data/states/images/ and import them here.
// If images aren't present yet, the page shows a gradient placeholder.
// ---------------------------------------------------------------------------
import cottonImg from "./images/gujarat-cotton.png";
import groundnutImg from "./images/gujarat-groundnut.png";
import dairyImg from "./images/gujarat-dairy.png";

const gujarat: StateDetailContent = {
  stateId: "GJ",
  heroTitle: "Gujarat",
  heroSubtitle:
    "India's leading producer of cotton & groundnuts, home to the world's largest dairy cooperative, and a pioneer in agricultural innovation.",
  sections: [
    {
      id: "cotton",
      title: "Cotton — The White Gold of Gujarat",
      body: `Gujarat contributes over 35% of India's total cotton production, making it the country's largest cotton-growing state. The Saurashtra and North Gujarat regions provide ideal black cotton (regur) soil and semi-arid climate for Bt cotton cultivation. Mechanised harvesting is rapidly replacing manual picking, and drip-irrigation schemes have boosted per-hectare yields significantly over the last decade.\n\nThe state government's Krushi Mahotsav initiative provides farmers with subsidised seeds, soil-testing kits, and market intelligence, helping Gujarat maintain its dominant position in cotton exports.`,
      imagePosition: "left",
      image: cottonImg,
      imageCaption: "Cotton harvest in Saurashtra, Gujarat",
    },
    {
      id: "groundnut",
      title: "Groundnut — The Oilseed Capital",
      body: `With roughly 25% of India's total groundnut output, Gujarat is synonymous with peanut farming. Junagadh, Amreli, and Rajkot districts together form the country's largest contiguous groundnut-growing belt. The crop thrives in the well-drained sandy loam soils and moderate rainfall of the Saurashtra peninsula.\n\nGroundnut oil (known locally as "singtel") is a kitchen staple across western India, and Gujarat's state-of-the-art oil mills process millions of tonnes annually. Value-added products like roasted peanuts, peanut butter, and cattle-feed cakes add significant revenue for farming cooperatives.`,
      imagePosition: "right",
      image: groundnutImg,
      imageCaption: "Groundnut fields near Junagadh",
    },
    {
      id: "dairy",
      title: "Dairy Revolution — The Amul Story",
      body: `Gujarat is the birthplace of India's White Revolution. The Amul cooperative, founded in Anand in 1946, transformed village-level milk collection into a ₹60,000-crore empire and became a model replicated across the nation under Operation Flood.\n\nToday, over 36 lakh dairy farmers across 18,700+ village cooperatives contribute milk daily. Gujarat produces more than 160 lakh litres of milk per day, ranking among the top dairy states. The cooperative model ensures fair pricing, veterinary support, and cold-chain infrastructure down to the taluka level.`,
      imagePosition: "left",
      image: dairyImg,
      imageCaption: "Dairy farming in rural Gujarat",
    },
  ],
};

export default gujarat;
