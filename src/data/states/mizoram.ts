import type { StateDetailContent } from "./types";

const mizoram: StateDetailContent = {
  stateId: "MZ",
  heroTitle: "Mizoram",
  heroSubtitle: "Steep hills, jhum traditions and expanding spice and horticulture systems define Mizoram's agriculture.",
  sections: [
    {
      id: "topic-1",
      image: "/images/mizoram/1.png",
      title: "Ginger — A High-Value Spice",
      body: "Ginger is an important horticultural and spice crop with active research and farmer training in Mizoram.",
      imagePosition: "left",
      imageCaption: "Ginger"
    },
    {
      id: "topic-2",
      image: "/images/mizoram/2.png",
      title: "Turmeric — Spice & Processing",
      body: "Turmeric cultivation and processing are being promoted through improved varieties and farm-level processing technologies.",
      imagePosition: "right",
      imageCaption: "Turmeric"
    },
    {
      id: "topic-3",
      image: "/images/mizoram/3.png",
      title: "Jhum to Diversified Farming",
      body: "Traditional shifting cultivation remains part of the state's agricultural landscape, while watershed management and integrated vegetable-livestock systems offer alternatives.",
      imagePosition: "left",
      imageCaption: "Jhum to Diversified Farming"
    }
  ],
};

export default mizoram;
