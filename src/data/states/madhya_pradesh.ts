import type { StateDetailContent } from "./types";

const madhya_pradesh: StateDetailContent = {
  stateId: "MP",
  heroTitle: "Madhya Pradesh",
  heroSubtitle: "Central India's broad agricultural landscapes combine soybean, wheat, pulses and cotton across extensive rainfed areas.",
  sections: [
    {
      id: "topic-1",
      image: "/images/madhya_pradesh/1.jpg",
      title: "Soybean — The Soya Landscape",
      body: "Soybean is a defining kharif crop of Madhya Pradesh and is commonly integrated with wheat in central Indian cropping systems.",
      imagePosition: "left",
      imageCaption: "Soybean"
    },
    {
      id: "topic-2",
      image: "/images/madhya_pradesh/2.jpg",
      title: "Wheat — Central India's Rabi Fields",
      body: "Wheat is an important crop across the state's irrigated and semi-irrigated agricultural areas.",
      imagePosition: "right",
      imageCaption: "Wheat"
    },
    {
      id: "topic-3",
      image: "/images/madhya_pradesh/3.jpg",
      title: "Chickpea — Pulse Agriculture",
      body: "Chickpea is an important rabi pulse, particularly within central India's soybean-wheat and pulse-based farming systems.",
      imagePosition: "left",
      imageCaption: "Chickpea"
    }
  ],
};

export default madhya_pradesh;
