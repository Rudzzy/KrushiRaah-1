import type { StateDetailContent } from "./types";

const jharkhand: StateDetailContent = {
  stateId: "JH",
  heroTitle: "Jharkhand",
  heroSubtitle: "Rainfed rice fields, pulses, horticulture and traditional forest-linked livelihoods shape Jharkhand's agriculture.",
  sections: [
    {
      id: "topic-1",
      image: "/images/jharkhand/1.jpg",
      title: "Rice — Rainfed Farming",
      body: "Rice is the principal field crop across much of Jharkhand, particularly in rainfed lowlands and uplands.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/jharkhand/2.jpg",
      title: "Lac — Agriculture Meets the Forest",
      body: "Lac cultivation is an important distinctive livelihood activity linked to host trees and rural communities.",
      imagePosition: "right",
      imageCaption: "Lac"
    },
    {
      id: "topic-3",
      image: "/images/jharkhand/3.jpg",
      title: "Rice-Fallow Pulses — Expanding the Season",
      body: "Chickpea and other crops can use rice fallows where water and soil conditions permit.",
      imagePosition: "left",
      imageCaption: "Rice-Fallow Pulses"
    }
  ],
};

export default jharkhand;
