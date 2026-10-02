import type { StateDetailContent } from "./types";

const uttarakhand: StateDetailContent = {
  stateId: "UK",
  heroTitle: "Uttarakhand",
  heroSubtitle: "Terraced mountain fields, Tarai agriculture and emerging horticulture coexist across Uttarakhand's dramatic elevation range.",
  sections: [
    {
      id: "topic-1",
      image: "/images/uttarakhand/1.jpg",
      title: "Mountain Millets — Crops of the Hills",
      body: "Finger millet and other traditional crops remain important to hill agriculture, where rainfall, slopes and limited irrigation influence farming.",
      imagePosition: "left",
      imageCaption: "Mountain Millets"
    },
    {
      id: "topic-2",
      image: "/images/uttarakhand/2.jpg",
      title: "Rice & Wheat — The Terai Plains",
      body: "The lower Tarai region supports more intensive rice and wheat agriculture than the mountainous districts.",
      imagePosition: "right",
      imageCaption: "Rice & Wheat"
    },
    {
      id: "topic-3",
      image: "/images/uttarakhand/3.jpg",
      title: "Herbal Agriculture — A New Diversification Path",
      body: "Farmers in areas such as Dehradun have diversified into herbs including basil, coriander, dill, parsley, thyme and mint.",
      imagePosition: "left",
      imageCaption: "Herbal Agriculture"
    }
  ],
};

export default uttarakhand;
