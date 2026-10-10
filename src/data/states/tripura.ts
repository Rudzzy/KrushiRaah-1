import type { StateDetailContent } from "./types";

const tripura: StateDetailContent = {
  stateId: "TR",
  heroTitle: "Tripura",
  heroSubtitle: "Rice fields, rubber plantations, tea gardens and pineapple orchards create Tripura's distinctive agricultural mosaic.",
  sections: [
    {
      id: "topic-1",
      image: "/images/tripura/1.png",
      title: "Pineapple — The Northeast Fruit",
      body: "Pineapple is one of Tripura's important horticultural crops and a major part of its agricultural identity.",
      imagePosition: "left",
      imageCaption: "Pineapple"
    },
    {
      id: "topic-2",
      image: "/images/tripura/2.jpg",
      title: "Rubber — Plantation Agriculture",
      body: "Rubber has become an important plantation crop alongside traditional rice farming.",
      imagePosition: "right",
      imageCaption: "Rubber"
    },
    {
      id: "topic-3",
      image: "/images/tripura/3.png",
      title: "Rice — Valley & Rainfed Fields",
      body: "Rice remains the principal field crop across Tripura, with both irrigated and rainfed cultivation.",
      imagePosition: "left",
      imageCaption: "Rice"
    }
  ],
};

export default tripura;
