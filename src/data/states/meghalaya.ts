import type { StateDetailContent } from "./types";

const meghalaya: StateDetailContent = {
  stateId: "ML",
  heroTitle: "Meghalaya",
  heroSubtitle: "High-rainfall hills support rice, maize, pineapple, spices and distinctive indigenous farming traditions.",
  sections: [
    {
      id: "topic-1",
      image: "/images/meghalaya/1.png",
      title: "Pineapple — Hillside Horticulture",
      body: "Pineapple is an important fruit crop in Meghalaya and fits the state's humid hill environment.",
      imagePosition: "left",
      imageCaption: "Pineapple"
    },
    {
      id: "topic-2",
      image: "/images/meghalaya/2.png",
      title: "Rice & Maize — The Hill Staples",
      body: "Rice and maize remain important field crops, with maize also connected to livestock systems.",
      imagePosition: "right",
      imageCaption: "Rice & Maize"
    },
    {
      id: "topic-3",
      image: "/images/meghalaya/3.jpg",
      title: "Traditional Hill Farming — Working with the Terrain",
      body: "Jhum cultivation has historically been important, while watershed management and improved farming systems are being promoted to reduce erosion and improve productivity.",
      imagePosition: "left",
      imageCaption: "Traditional Hill Farming"
    }
  ],
};

export default meghalaya;
