import type { StateDetailContent } from "./types";

const chandigarh: StateDetailContent = {
  stateId: "CH",
  heroTitle: "Chandigarh",
  heroSubtitle: "Small-scale peri-urban agriculture survives alongside one of India's most planned urban landscapes.",
  sections: [
    {
      id: "topic-1",
      image: "/images/chandigarh/1.jpg",
      title: "Peri-Urban Farming — Agriculture Beside the City",
      body: "Chandigarh's agricultural activity is small relative to its urban footprint, with farming concentrated around the city's peripheral areas.",
      imagePosition: "left",
      imageCaption: "Peri-Urban Farming"
    },
    {
      id: "topic-2",
      image: "/images/chandigarh/2.jpg",
      title: "Vegetable Cultivation — Fresh Produce Near Markets",
      body: "The proximity to a large urban market creates opportunities for vegetables and other short-duration crops.",
      imagePosition: "right",
      imageCaption: "Vegetable Cultivation"
    },
    {
      id: "topic-3",
      image: "/images/chandigarh/3.jpg",
      title: "Urban-Edge Agriculture — Efficient Land Use",
      body: "The agricultural story of Chandigarh is less about large commodity production and more about peri-urban farming, horticulture and efficient use of limited land.",
      imagePosition: "left",
      imageCaption: "Urban-Edge Agriculture"
    }
  ],
};

export default chandigarh;
