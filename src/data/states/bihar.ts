import type { StateDetailContent } from "./types";

const bihar: StateDetailContent = {
  stateId: "BR",
  heroTitle: "Bihar",
  heroSubtitle: "The fertile Gangetic plains support rice, wheat, maize, pulses, fruits and intensive smallholder agriculture.",
  sections: [
    {
      id: "topic-1",
      image: "/images/bihar/1.jpg",
      title: "Rice — Monsoon Agriculture",
      body: "Rice is widely cultivated across Bihar, including flood-prone and rainfed areas.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/bihar/2.jpg",
      title: "Wheat — The Rabi Season",
      body: "Wheat is a major winter crop across the state's Gangetic plains.",
      imagePosition: "right",
      imageCaption: "Wheat"
    },
    {
      id: "topic-3",
      image: "/images/bihar/3.jpg",
      title: "Litchi & Horticulture — Fruit from the Plains",
      body: "Bihar's horticultural identity includes litchi alongside vegetables, fruits and other diversified crops.",
      imagePosition: "left",
      imageCaption: "Litchi & Horticulture"
    }
  ],
};

export default bihar;
