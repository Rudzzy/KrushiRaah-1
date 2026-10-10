import type { StateDetailContent } from "./types";

const west_bengal: StateDetailContent = {
  stateId: "WB",
  heroTitle: "West Bengal",
  heroSubtitle: "Rice, jute, potatoes, mustard and Darjeeling tea reflect West Bengal's extraordinary agricultural diversity.",
  sections: [
    {
      id: "topic-1",
      image: "/images/west_bengal/1.png",
      title: "Rice — The Main Field Crop",
      body: "Rice is cultivated across irrigated and rainfed landscapes, from the Gangetic plains to eastern and southern districts.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/west_bengal/2.png",
      title: "Jute — The Golden Fibre",
      body: "Jute is an important commercial crop, particularly in the humid plains. ICAR documents the jute-rice system in the Terai region.",
      imagePosition: "right",
      imageCaption: "Jute"
    },
    {
      id: "topic-3",
      image: "/images/west_bengal/3.png",
      title: "Potato — The Winter Cash Crop",
      body: "West Bengal is one of India's top potato-producing states, with extensive cultivation across the Hooghly belt during the winter season.",
      imagePosition: "left",
      imageCaption: "Potato Cultivation"
    }
  ],
};

export default west_bengal;
