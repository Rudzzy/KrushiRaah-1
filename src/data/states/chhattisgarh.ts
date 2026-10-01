import type { StateDetailContent } from "./types";

const chhattisgarh: StateDetailContent = {
  stateId: "CG",
  heroTitle: "Chhattisgarh",
  heroSubtitle: "Rice landscapes, rainfed farming and diverse pulses define the agricultural heartland of central-eastern India.",
  sections: [
    {
      id: "topic-1",
      image: "/images/chhattisgarh/1.jpg",
      title: "Rice — The Paddy Landscape",
      body: "Rice dominates much of Chhattisgarh's agricultural system, particularly across its rainfed plains and lowlands.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/chhattisgarh/2.jpg",
      title: "Pulses — Rice-Fallow Opportunity",
      body: "Rice fallows provide opportunities for chickpea, lentil and other pulse crops after the monsoon season.",
      imagePosition: "right",
      imageCaption: "Pulses"
    },
    {
      id: "topic-3",
      image: "/images/chhattisgarh/3.jpg",
      title: "Rainfed Farming — Managing Monsoon Agriculture",
      body: "Water harvesting, drought-tolerant crops and diversification are important because a large portion of agriculture depends on rainfall.",
      imagePosition: "left",
      imageCaption: "Rainfed Farming"
    }
  ],
};

export default chhattisgarh;
