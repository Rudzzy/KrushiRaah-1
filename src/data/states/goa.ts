import type { StateDetailContent } from "./types";

const goa: StateDetailContent = {
  stateId: "GA",
  heroTitle: "Goa",
  heroSubtitle: "Coastal rice fields, coconut groves, cashew plantations and fisheries shape Goa's compact agricultural landscape.",
  sections: [
    {
      id: "topic-1",
      image: "/images/goa/1.jpg",
      title: "Rice — The Monsoon Fields",
      body: "Rice is Goa's principal crop, with both lowland and rainfed cultivation.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/goa/2.jpg",
      title: "Cashew — Coastal Plantation Agriculture",
      body: "Cashew is an important plantation crop, with established cultivation and processing traditions.",
      imagePosition: "right",
      imageCaption: "Cashew"
    },
    {
      id: "topic-3",
      image: "/images/goa/3.jpg",
      title: "Coconut — The Coastal Farm",
      body: "Coconut is deeply integrated into Goa's agricultural landscape and can be combined with banana, ginger, pineapple and vegetables in multispecies systems.",
      imagePosition: "left",
      imageCaption: "Coconut"
    }
  ],
};

export default goa;
