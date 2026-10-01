import type { StateDetailContent } from "./types";

const haryana: StateDetailContent = {
  stateId: "HR",
  heroTitle: "Haryana",
  heroSubtitle: "Highly irrigated plains combine wheat, rice, cotton and modern mechanized farming.",
  sections: [
    {
      id: "topic-1",
      image: "/images/haryana/1.jpg",
      title: "Wheat — The Winter Crop",
      body: "Wheat is central to Haryana's agricultural system, especially within rice-wheat rotations.",
      imagePosition: "left",
      imageCaption: "Wheat"
    },
    {
      id: "topic-2",
      image: "/images/haryana/2.jpg",
      title: "Basmati Rice — Aromatic Grain",
      body: "Haryana's irrigated northern and eastern agricultural areas support basmati cultivation alongside other rice systems.",
      imagePosition: "right",
      imageCaption: "Basmati Rice"
    },
    {
      id: "topic-3",
      image: "/images/haryana/3.jpg",
      title: "Farm Mechanization — Modern Plains Agriculture",
      body: "Haryana has extensive irrigation and mechanized farming. Zero tillage, residue management and crop diversification are increasingly important responses to soil and water pressures.",
      imagePosition: "left",
      imageCaption: "Farm Mechanization"
    }
  ],
};

export default haryana;
