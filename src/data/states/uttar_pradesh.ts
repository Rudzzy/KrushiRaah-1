import type { StateDetailContent } from "./types";

const uttar_pradesh: StateDetailContent = {
  stateId: "UP",
  heroTitle: "Uttar Pradesh",
  heroSubtitle: "Vast Gangetic plains support wheat, rice, sugarcane, potatoes, pulses and diverse horticulture.",
  sections: [
    {
      id: "topic-1",
      image: "/images/uttar_pradesh/1.png",
      title: "Sugarcane — The Sugar Belt",
      body: "Sugarcane is a major agricultural and processing crop across western and central Uttar Pradesh.",
      imagePosition: "left",
      imageCaption: "Sugarcane"
    },
    {
      id: "topic-2",
      image: "/images/uttar_pradesh/2.png",
      title: "Wheat & Rice — The Gangetic Grain Belt",
      body: "The fertile plains support extensive wheat and rice cultivation alongside pulses and oilseeds.",
      imagePosition: "right",
      imageCaption: "Wheat & Rice"
    },
    {
      id: "topic-3",
      image: "/images/uttar_pradesh/3.png",
      title: "Potato — From Field to Processing",
      body: "Potato is an important crop in Uttar Pradesh, particularly across the central and western agricultural belt.",
      imagePosition: "left",
      imageCaption: "Potato"
    }
  ],
};

export default uttar_pradesh;
