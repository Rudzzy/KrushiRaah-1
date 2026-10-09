import type { StateDetailContent } from "./types";

const manipur: StateDetailContent = {
  stateId: "MN",
  heroTitle: "Manipur",
  heroSubtitle: "Valley rice fields, hill farming, horticulture and integrated livestock-fish systems shape Manipur's agriculture.",
  sections: [
    {
      id: "topic-1",
      image: "/images/manipur/1.png",
      title: "Rice — The Valley Fields",
      body: "Rice is the most important crop and occupies much of the agricultural land in the valley systems.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/manipur/2.png",
      title: "Horticulture — Fruits from the Hills",
      body: "Pineapple, citrus and other horticultural crops provide diversification beyond rice.",
      imagePosition: "right",
      imageCaption: "Horticulture"
    },
    {
      id: "topic-3",
      image: "/images/manipur/3.png",
      title: "Integrated Farming — Rice, Fish & Livestock",
      body: "ICAR has documented integrated farming systems combining rice, piggery, fishery and poultry to diversify farm livelihoods.",
      imagePosition: "left",
      imageCaption: "Integrated Farming"
    }
  ],
};

export default manipur;
