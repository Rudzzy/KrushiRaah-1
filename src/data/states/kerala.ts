import type { StateDetailContent } from "./types";

const kerala: StateDetailContent = {
  stateId: "KL",
  heroTitle: "Kerala",
  heroSubtitle: "Coconut gardens, spice plantations, rubber and mixed farming thrive between the Western Ghats and Arabian Sea.",
  sections: [
    {
      id: "topic-1",
      image: "/images/kerala/1.png",
      title: "Coconut — The Tree of the Coast",
      body: "Coconut is woven into Kerala's agricultural landscape and is frequently combined with other crops.",
      imagePosition: "left",
      imageCaption: "Coconut"
    },
    {
      id: "topic-2",
      image: "/images/kerala/2.png",
      title: "Spices — Pepper & Cardamom",
      body: "Kerala's humid hills and plantation zones support globally recognized spice-growing traditions, particularly black pepper and cardamom.",
      imagePosition: "right",
      imageCaption: "Spices"
    },
    {
      id: "topic-3",
      image: "/images/kerala/3.png",
      title: "Integrated Farming — Rice, Fish, Coconut & Livestock",
      body: "Kerala's smallholder systems often combine several enterprises, including rice, coconut, fish and livestock.",
      imagePosition: "left",
      imageCaption: "Integrated Farming"
    }
  ],
};

export default kerala;
