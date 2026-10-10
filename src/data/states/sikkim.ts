import type { StateDetailContent } from "./types";

const sikkim: StateDetailContent = {
  stateId: "SK",
  heroTitle: "Sikkim",
  heroSubtitle: "Mountain agriculture combines organic farming, large cardamom, ginger and off-season horticulture.",
  sections: [
    {
      id: "topic-1",
      image: "/images/sikkim/1.png",
      title: "Large Cardamom — The Mountain Spice",
      body: "Large cardamom is one of Sikkim's distinctive agricultural products and thrives in its mountain environment.",
      imagePosition: "left",
      imageCaption: "Large Cardamom"
    },
    {
      id: "topic-2",
      image: "/images/sikkim/2.png",
      title: "Organic Agriculture — Farming with the Hills",
      body: "Sikkim has built a strong identity around organic agriculture and ecological farming practices.",
      imagePosition: "right",
      imageCaption: "Organic Agriculture"
    },
    {
      id: "topic-3",
      image: "/images/sikkim/3.png",
      title: "Ginger & Off-Season Vegetables",
      body: "Ginger, vegetables and other horticultural crops provide important diversification opportunities for mountain farmers.",
      imagePosition: "left",
      imageCaption: "Ginger & Off-Season Vegetables"
    }
  ],
};

export default sikkim;
