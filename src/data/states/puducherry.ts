import type { StateDetailContent } from "./types";

const puducherry: StateDetailContent = {
  stateId: "PY",
  heroTitle: "Puducherry",
  heroSubtitle: "Coastal paddy fields, blackgram, banana, sugarcane and coconut define Puducherry's agricultural landscape.",
  sections: [
    {
      id: "topic-1",
      image: "/images/puducherry/1.png",
      title: "Rice — Coastal Delta Agriculture",
      body: "Rice is one of Puducherry's principal crops, supported by its coastal and deltaic agricultural soils.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/puducherry/2.png",
      title: "Banana — Diversified Horticulture",
      body: "Banana is cultivated for fresh consumption, culinary use and leaves, alongside other horticultural crops.",
      imagePosition: "right",
      imageCaption: "Banana"
    },
    {
      id: "topic-3",
      image: "/images/puducherry/3.png",
      title: "Coconut & Mixed Cropping — Small-Farm Diversification",
      body: "Coconut can be combined with banana, turmeric, ginger, vegetables and fodder crops in high-density multispecies systems.",
      imagePosition: "left",
      imageCaption: "Coconut & Mixed Cropping"
    }
  ],
};

export default puducherry;
