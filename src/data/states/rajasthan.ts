import type { StateDetailContent } from "./types";

const rajasthan: StateDetailContent = {
  stateId: "RJ",
  heroTitle: "Rajasthan",
  heroSubtitle: "Arid landscapes demand water-smart farming, with pearl millet, mustard, pulses and spices adapted to dry conditions.",
  sections: [
    {
      id: "topic-1",
      image: "/images/rajasthan/1.jpg",
      title: "Pearl Millet — The Desert Grain",
      body: "Pearl millet is especially suited to Rajasthan's dry conditions and is a major crop across the state's rainfed farming regions.",
      imagePosition: "left",
      imageCaption: "Pearl Millet"
    },
    {
      id: "topic-2",
      image: "/images/rajasthan/2.jpg",
      title: "Mustard — Winter Oilseed Fields",
      body: "Mustard forms an important part of Rajasthan's rabi agriculture and fits well into its comparatively dry winter climate.",
      imagePosition: "right",
      imageCaption: "Mustard"
    },
    {
      id: "topic-3",
      image: "/images/rajasthan/3.jpg",
      title: "Water-Smart Agriculture — Farming with Scarcity",
      body: "More than much of India's agricultural land, Rajasthan's farming depends on managing rainfall variability, irrigation and water quality. Drip irrigation, water harvesting and soil management are important agricultural strategies.",
      imagePosition: "left",
      imageCaption: "Water-Smart Agriculture"
    }
  ],
};

export default rajasthan;
