import type { StateDetailContent } from "./types";

const maharashtra: StateDetailContent = {
  stateId: "MH",
  heroTitle: "Maharashtra",
  heroSubtitle: "From the Konkan coast to the Deccan plateau, Maharashtra's agriculture spans sugarcane, cotton, soybean, sorghum and horticulture.",
  sections: [
    {
      id: "topic-1",
      title: "Sugarcane — Irrigated Agriculture",
      body: "Sugarcane forms an important part of Maharashtra's irrigated agricultural economy, particularly in parts of western Maharashtra.",
      imagePosition: "left",
      imageCaption: "Sugarcane"
    },
    {
      id: "topic-2",
      title: "Cotton & Soybean — Vidarbha and Marathwada",
      body: "Rainfed cotton-soybean systems are prominent across parts of the state's interior plateau.",
      imagePosition: "right",
      imageCaption: "Cotton & Soybean"
    },
    {
      id: "topic-3",
      title: "Horticulture — Grapes, Onions & More",
      body: "Maharashtra's varied climate supports major horticultural systems including grapes, onion and other fruits and vegetables. ICAR identifies sugarcane, cotton, sorghum, pearl millet, chickpea, soybean, sunflower and safflower among important crops.",
      imagePosition: "left",
      imageCaption: "Horticulture"
    }
  ],
};

export default maharashtra;
