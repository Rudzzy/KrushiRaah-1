import type { StateDetailContent } from "./types";

const andhra_pradesh: StateDetailContent = {
  stateId: "AP",
  heroTitle: "Andhra Pradesh",
  heroSubtitle: "River deltas, drylands and a long coastline support rice, chilli, groundnut, cotton, horticulture and fisheries.",
  sections: [
    {
      id: "topic-1",
      image: "/images/andhra_pradesh/1.png",
      title: "Rice — The Delta Fields",
      body: "The irrigated delta regions support extensive rice cultivation, while rainfed rice is also grown elsewhere.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/andhra_pradesh/2.jpg",
      title: "Chilli — A High-Value Crop",
      body: "Chilli is an important commercial crop in Andhra Pradesh, particularly across parts of the Krishna-Guntur agricultural belt.",
      imagePosition: "right",
      imageCaption: "Chilli"
    },
    {
      id: "topic-3",
      image: "/images/andhra_pradesh/3.png",
      title: "Coastal Agriculture & Aquaculture",
      body: "Andhra Pradesh's long coastline and delta systems support agriculture alongside fisheries and aquaculture. ICAR identifies rice, cotton, groundnut, pigeonpea, sunflower, blackgram and sorghum among important crops.",
      imagePosition: "left",
      imageCaption: "Coastal Agriculture & Aquaculture"
    }
  ],
};

export default andhra_pradesh;
