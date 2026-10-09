import type { StateDetailContent } from "./types";

const lakshadweep: StateDetailContent = {
  stateId: "LD",
  heroTitle: "Lakshadweep",
  heroSubtitle: "Coral islands, coconut gardens, organic farming and marine livelihoods define agriculture in Lakshadweep.",
  sections: [
    {
      id: "topic-1",
      image: "/images/lakshadweep/1.png",
      title: "Coconut — The Island's Core Crop",
      body: "Coconut dominates Lakshadweep's agricultural landscape, with plantations surrounding settlements.",
      imagePosition: "left",
      imageCaption: "Coconut"
    },
    {
      id: "topic-2",
      image: "/images/lakshadweep/2.png",
      title: "Organic Island Agriculture — Low-Input Farming",
      body: "Lakshadweep has a distinctive community-based agricultural tradition centered on coconut, backyard vegetables and biomass recycling. ICAR describes the islands' long-standing low-input organic practices.",
      imagePosition: "right",
      imageCaption: "Organic Island Agriculture"
    },
    {
      id: "topic-3",
      image: "/images/lakshadweep/3.png",
      title: "Marine Farming — Beyond the Land",
      body: "Agriculture in Lakshadweep exists alongside fishing and emerging seaweed cultivation. ICAR has documented seaweed farming demonstrations across inhabited islands.",
      imagePosition: "left",
      imageCaption: "Marine Farming"
    }
  ],
};

export default lakshadweep;
