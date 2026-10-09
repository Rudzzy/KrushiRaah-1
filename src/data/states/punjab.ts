import type { StateDetailContent } from "./types";

const punjab: StateDetailContent = {
  stateId: "PB",
  heroTitle: "Punjab",
  heroSubtitle: "Intensive irrigated agriculture and the rice-wheat system have shaped Punjab's modern farming landscape.",
  sections: [
    {
      id: "topic-1",
      image: "/images/punjab/1.jpg",
      title: "Wheat — The Rabi Backbone",
      body: "Wheat forms a major part of Punjab's intensive agricultural system and is strongly associated with the state's rice-wheat rotation.",
      imagePosition: "left",
      imageCaption: "Wheat"
    },
    {
      id: "topic-2",
      image: "/images/punjab/2.jpg",
      title: "Rice & Basmati — Fields of the Punjab Plains",
      body: "Rice is extensively irrigated across Punjab. Basmati and other aromatic rice varieties form an important part of the state's agricultural identity.",
      imagePosition: "right",
      imageCaption: "Rice & Basmati"
    },
    {
      id: "topic-3",
      image: "/images/punjab/3.png",
      title: "Conservation Agriculture — Beyond the Rice-Wheat Cycle",
      body: "Punjab faces groundwater and soil-health pressures associated with intensive agriculture. Zero tillage, direct-seeded rice and crop diversification are important agricultural themes in the state.",
      imagePosition: "left",
      imageCaption: "Conservation Agriculture"
    }
  ],
};

export default punjab;
