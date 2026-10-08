import type { StateDetailContent } from "./types";

const nagaland: StateDetailContent = {
  stateId: "NL",
  heroTitle: "Nagaland",
  heroSubtitle: "Mountain agriculture blends rice, maize, horticulture, spices and traditional jhum farming.",
  sections: [
    {
      id: "topic-1",
      image: "/images/nagaland/1.jpg",
      title: "Naga King Chilli — Fire from the Hills",
      body: "King chilli is one of Nagaland's distinctive high-value crops and a strong part of the state's agricultural identity.",
      imagePosition: "left",
      imageCaption: "Naga King Chilli"
    },
    {
      id: "topic-2",
      image: "/images/nagaland/2.jpg",
      title: "Rice — Mountain Valley Farming",
      body: "Rice remains the important field crop, grown through both valley cultivation and traditional hill systems.",
      imagePosition: "right",
      imageCaption: "Rice"
    },
    {
      id: "topic-3",
      image: "/images/nagaland/3.jpg",
      title: "Diversified Farming — More Than One Crop",
      body: "Integrated farms can combine tea, rice, banana, king chilli, maize, ginger, turmeric, vegetables, livestock and fisheries.",
      imagePosition: "left",
      imageCaption: "Diversified Farming"
    }
  ],
};

export default nagaland;
