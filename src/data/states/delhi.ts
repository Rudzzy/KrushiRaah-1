import type { StateDetailContent } from "./types";

const delhi: StateDetailContent = {
  stateId: "DL",
  heroTitle: "Delhi",
  heroSubtitle: "Urban agriculture survives around the capital through vegetable cultivation, horticulture and protected farming.",
  sections: [
    {
      id: "topic-1",
      image: "/images/delhi/1.jpg",
      title: "Vegetables — The Capital's Peri-Urban Farms",
      body: "Delhi's agricultural activity is dominated more by horticulture and vegetables than by large-scale field crops. Tomato, brinjal, chilli, okra, cauliflower, cabbage, carrot and radish are documented crops.",
      imagePosition: "left",
      imageCaption: "Vegetables"
    },
    {
      id: "topic-2",
      image: "/images/delhi/2.jpg",
      title: "Floriculture — Flowers Around the City",
      body: "Rose and gladiolus cultivation form part of Delhi's horticultural activity, including protected cultivation.",
      imagePosition: "right",
      imageCaption: "Floriculture"
    },
    {
      id: "topic-3",
      image: "/images/delhi/3.jpg",
      title: "Protected Agriculture — Farming in Limited Space",
      body: "Greenhouses, vegetable transplanters, zero-till equipment and other technologies have been identified for improving agricultural productivity around Delhi.",
      imagePosition: "left",
      imageCaption: "Protected Agriculture"
    }
  ],
};

export default delhi;
