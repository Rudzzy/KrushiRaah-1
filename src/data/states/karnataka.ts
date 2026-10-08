import type { StateDetailContent } from "./types";

const karnataka: StateDetailContent = {
  stateId: "KA",
  heroTitle: "Karnataka",
  heroSubtitle: "Dryland millets, coffee plantations, rice, pulses and diversified horticulture span Karnataka's varied agro-climates.",
  sections: [
    {
      id: "topic-1",
      image: "/images/karnataka/1.jpg",
      title: "Ragi — A Dryland Staple",
      body: "Finger millet is strongly associated with Karnataka's dryland agriculture and food traditions.",
      imagePosition: "left",
      imageCaption: "Ragi"
    },
    {
      id: "topic-2",
      image: "/images/karnataka/2.jpg",
      title: "Coffee — The Western Ghats Plantations",
      body: "Coffee cultivation is concentrated in the cooler, wetter highlands, particularly across Kodagu, Chikkamagaluru and surrounding areas.",
      imagePosition: "right",
      imageCaption: "Coffee"
    },
    {
      id: "topic-3",
      image: "/images/karnataka/3.jpg",
      title: "Rice + Dairy + Sericulture — Integrated Farming",
      body: "Karnataka supports combinations of crop cultivation, dairy and sericulture, creating diversified farm systems.",
      imagePosition: "left",
      imageCaption: "Rice + Dairy + Sericulture"
    }
  ],
};

export default karnataka;
