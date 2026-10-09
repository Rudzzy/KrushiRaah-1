import type { StateDetailContent } from "./types";

const gujarat: StateDetailContent = {
  stateId: "GJ",
  heroTitle: "Gujarat",
  heroSubtitle: "Cotton, groundnut, dryland farming and a powerful dairy cooperative tradition define Gujarat's agricultural identity.",
  sections: [
    {
      id: "topic-1",
      image: "/images/gujarat/1.jpg",
      title: "Cotton — The White Gold",
      body: "Cotton is one of Gujarat's defining commercial crops, particularly across its black-soil and semi-arid agricultural regions.",
      imagePosition: "left",
      imageCaption: "Cotton"
    },
    {
      id: "topic-2",
      image: "/images/gujarat/2.jpg",
      title: "Groundnut — Oilseed Country",
      body: "Groundnut is another major crop associated with Gujarat's agricultural landscape, especially in Saurashtra.",
      imagePosition: "right",
      imageCaption: "Groundnut"
    },
    {
      id: "topic-3",
      image: "/images/gujarat/3.png",
      title: "Dairy — The Cooperative Model",
      body: "Gujarat's agricultural identity extends beyond field crops into dairy and cooperative farming, with the Amul movement originating in the state.",
      imagePosition: "left",
      imageCaption: "Dairy"
    }
  ],
};

export default gujarat;
