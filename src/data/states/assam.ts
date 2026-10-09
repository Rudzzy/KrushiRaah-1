import type { StateDetailContent } from "./types";

const assam: StateDetailContent = {
  stateId: "AS",
  heroTitle: "Assam",
  heroSubtitle: "Brahmaputra valley rice fields meet world-famous tea gardens and integrated crop-livestock-fish farming.",
  sections: [
    {
      id: "topic-1",
      image: "/images/assam/1.jpg",
      title: "Tea — The Assam Gardens",
      body: "Tea plantations are one of Assam's most recognizable agricultural landscapes.",
      imagePosition: "left",
      imageCaption: "Tea"
    },
    {
      id: "topic-2",
      image: "/images/assam/2.png",
      title: "Rice — The Brahmaputra Valley",
      body: "Rice dominates field agriculture, with much of the state's rice production depending on rainfall.",
      imagePosition: "right",
      imageCaption: "Rice"
    },
    {
      id: "topic-3",
      image: "/images/assam/3.png",
      title: "Integrated Farming — Crop, Fish & Livestock",
      body: "Assam has strong potential for integrated systems combining crops with dairy, fishery, piggery, duckery and poultry.",
      imagePosition: "left",
      imageCaption: "Integrated Farming"
    }
  ],
};

export default assam;
