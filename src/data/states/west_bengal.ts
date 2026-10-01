import type { StateDetailContent } from "./types";

const west_bengal: StateDetailContent = {
  stateId: "WB",
  heroTitle: "West Bengal",
  heroSubtitle: "Rice, jute, potatoes, mustard and Darjeeling tea reflect West Bengal's extraordinary agricultural diversity.",
  sections: [
    {
      id: "topic-1",
      image: "/images/west_bengal/1.jpg",
      title: "Rice — The Main Field Crop",
      body: "Rice is cultivated across irrigated and rainfed landscapes, from the Gangetic plains to eastern and southern districts.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/west_bengal/2.jpg",
      title: "Jute — The Golden Fibre",
      body: "Jute is an important commercial crop, particularly in the humid plains. ICAR documents the jute-rice system in the Terai region.",
      imagePosition: "right",
      imageCaption: "Jute"
    },
    {
      id: "topic-3",
      image: "/images/west_bengal/3.jpg",
      title: "Darjeeling Tea — Mountain Plantation Agriculture",
      body: "The Darjeeling hills create a distinctive high-elevation tea-growing environment separate from the state's rice and jute plains.",
      imagePosition: "left",
      imageCaption: "Darjeeling Tea"
    }
  ],
};

export default west_bengal;
