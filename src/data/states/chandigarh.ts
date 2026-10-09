import type { StateDetailContent } from "./types";

const chandigarh: StateDetailContent = {
  stateId: "CH",
  heroTitle: "Chandigarh",
  heroSubtitle: "Small-scale peri-urban agriculture survives alongside one of India's most planned urban landscapes.",
  sections: [
    {
      id: "topic-1",
      image: "/images/chandigarh/1.png",
      title: "Peri-Urban Farming — Agriculture Beside the City",
      body: "Chandigarh's agricultural activity is small relative to its urban footprint, with farming concentrated around the city's peripheral areas.",
      imagePosition: "left",
      imageCaption: "Peri-Urban Farming"
    },
    {
      id: "topic-2",
      image: "/images/chandigarh/2.png",
      title: "Floriculture & Botanical Gardens",
      body: "Chandigarh is famous for its extensive green spaces and gardens, such as the Zakir Hussain Rose Garden, making floriculture a prominent urban agricultural activity.",
      imagePosition: "right",
      imageCaption: "Urban Botanical Gardens"
    },
    {
      id: "topic-3",
      image: "/images/chandigarh/3.png",
      title: "Rooftop & Modern Urban Farming",
      body: "Due to limited land availability, many residents and urban farmers in Chandigarh are adopting rooftop gardening, hydroponics, and modern vertical farming techniques.",
      imagePosition: "left",
      imageCaption: "Rooftop Urban Farming"
    }
  ],
};

export default chandigarh;
