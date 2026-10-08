import type { StateDetailContent } from "./types";

const ladakh: StateDetailContent = {
  stateId: "LA",
  heroTitle: "Ladakh",
  heroSubtitle: "High-altitude agriculture survives on short growing seasons, mountain water and remarkable cold-arid resilience.",
  sections: [
    {
      id: "topic-1",
      image: "/images/ladakh/1.jpg",
      title: "Barley — A Crop Built for the Mountains",
      body: "Barley is closely associated with Ladakh's short growing season and high-altitude farming systems. Traditional varieties and local food systems remain important to the region.",
      imagePosition: "left",
      imageCaption: "Barley"
    },
    {
      id: "topic-2",
      image: "/images/ladakh/2.jpg",
      title: "Apricot — The Ladakhi Orchard",
      body: "Apricot is one of Ladakh's distinctive horticultural products. The region's dry climate and high elevation create a specialized environment for temperate fruit cultivation. ICAR has specifically documented apricot selections from Ladakh.",
      imagePosition: "right",
      imageCaption: "Apricot"
    },
    {
      id: "topic-3",
      image: "/images/ladakh/3.jpg",
      title: "High-Altitude Farming — Agriculture Against the Climate",
      body: "Farming is concentrated around irrigated settlements and river valleys because of Ladakh's cold-arid environment. Limited water and a short growing season make careful irrigation and crop selection central to agriculture.",
      imagePosition: "left",
      imageCaption: "High-Altitude Farming"
    }
  ],
};

export default ladakh;
