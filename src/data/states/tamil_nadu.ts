import type { StateDetailContent } from "./types";

const tamil_nadu: StateDetailContent = {
  stateId: "TN",
  heroTitle: "Tamil Nadu",
  heroSubtitle: "Rice, banana, sugarcane, groundnut and diverse horticulture thrive through irrigation, tanks and intensive farming.",
  sections: [
    {
      id: "topic-1",
      image: "/images/tamil_nadu/1.jpg",
      title: "Rice — The Delta Fields",
      body: "Rice is central to Tamil Nadu's agriculture, particularly in irrigated delta regions.",
      imagePosition: "left",
      imageCaption: "Rice"
    },
    {
      id: "topic-2",
      image: "/images/tamil_nadu/2.jpg",
      title: "Banana — Traditional & Modern Cultivation",
      body: "Tamil Nadu has extensive banana-growing regions and a wide diversity of traditional cultivars. ICAR's National Research Centre for Banana is based at Tiruchirappalli.",
      imagePosition: "right",
      imageCaption: "Banana"
    },
    {
      id: "topic-3",
      image: "/images/tamil_nadu/3.jpg",
      title: "Tank Irrigation — Water-Shaped Agriculture",
      body: "Village tanks, reservoirs, irrigation systems and water harvesting have historically played a major role in supporting cultivation in Tamil Nadu.",
      imagePosition: "left",
      imageCaption: "Tank Irrigation"
    }
  ],
};

export default tamil_nadu;
