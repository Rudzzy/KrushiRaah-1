import type { StateDetailContent } from "./types";

const telangana: StateDetailContent = {
  stateId: "TS",
  heroTitle: "Telangana",
  heroSubtitle: "Rice, cotton, chilli and turmeric grow across Telangana's plateau landscapes and irrigated command areas.",
  sections: [
    {
      id: "topic-1",
      image: "/images/telangana/1.jpg",
      title: "Rice — Irrigated Paddy Landscapes",
      body: "Irrigation development has strengthened rice cultivation in several parts of Telangana.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/telangana/2.jpg",
      title: "Cotton — The Black Soil Crop",
      body: "Cotton is strongly associated with Telangana's black-soil and rainfed agricultural zones.",
      imagePosition: "right",
      imageCaption: "Cotton"
    },
    {
      id: "topic-3",
      image: "/images/telangana/3.jpg",
      title: "Chilli & Turmeric — High-Value Crops",
      body: "Chilli and turmeric form important commercial crop systems alongside rice and cotton. ICAR identifies rice, castor, cotton and chilli among dominant cropping systems in Telangana.",
      imagePosition: "left",
      imageCaption: "Chilli & Turmeric"
    }
  ],
};

export default telangana;
