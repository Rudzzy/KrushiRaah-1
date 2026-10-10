import type { StateDetailContent } from "./types";

const odisha: StateDetailContent = {
  stateId: "OD",
  heroTitle: "Odisha",
  heroSubtitle: "Rice dominates the landscape while pulses, oilseeds, horticulture and coastal farming diversify Odisha's agriculture.",
  sections: [
    {
      id: "topic-1",
      image: "/images/odisha/1.jpg",
      title: "Rice — The Mainstay",
      body: "Rice is the dominant agricultural crop across much of Odisha, under both rainfed and irrigated conditions.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/odisha/2.png",
      title: "Pulses & Oilseeds — Diversifying Rice Landscapes",
      body: "Horsegram, pulses, mustard and groundnut provide important diversification opportunities.",
      imagePosition: "right",
      imageCaption: "Pulses & Oilseeds"
    },
    {
      id: "topic-3",
      image: "/images/odisha/3.png",
      title: "Rice-Fish-Horticulture Systems",
      body: "Integrated farming combining rice, fish, vegetables, fruits, poultry and livestock is particularly relevant in waterlogged and lowland environments.",
      imagePosition: "left",
      imageCaption: "Rice-Fish-Horticulture Systems"
    }
  ],
};

export default odisha;
