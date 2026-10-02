export interface StateInfo {
  id: string;
  name: string;
  soils: string[];
  crops: string[];
  brief: string;
}

export const statesData: StateInfo[] = [
  {
    id: "JK",
    name: "Jammu & Kashmir",
    soils: ["Alluvial Soil", "Karewa Soil", "Mountain Soil", "Forest Soil"],
    crops: ["Apple", "Saffron", "Walnut", "Rice", "Maize", "Wheat", "Apricot"],
    brief:
      "Known for temperate fruit orchards, saffron cultivation, walnuts, and rice farming across the Kashmir Valley and Jammu region.",
  },
  {
    id: "LA",
    name: "Ladakh",
    soils: ["Mountain Soil", "Alluvial Soil", "Sandy Soil", "Cold-Arid Soil"],
    crops: ["Barley", "Wheat", "Peas", "Potato", "Apricot", "Apple", "Buckwheat"],
    brief:
      "High-altitude agriculture shaped by a cold-arid climate, short growing seasons, traditional barley cultivation, and distinctive apricot orchards.",
  },
  {
    id: "HP",
    name: "Himachal Pradesh",
    soils: ["Mountain Soil", "Forest Soil", "Brown Hill Soil", "Alluvial Soil"],
    crops: ["Apple", "Maize", "Wheat", "Rice", "Barley", "Potato", "Plum"],
    brief:
      "Himalayan agriculture is known for apple orchards, temperate fruits, terrace farming, maize, wheat, and diverse mountain horticulture.",
  },
  {
    id: "PB",
    name: "Punjab",
    soils: ["Alluvial Soil", "Loamy Soil", "Sandy Loam"],
    crops: ["Wheat", "Rice", "Basmati Rice", "Cotton", "Maize", "Sugarcane", "Mustard"],
    brief:
      "Intensive irrigated agriculture is dominated by wheat and rice, alongside basmati, cotton, maize, and modern conservation-farming practices.",
  },
  {
    id: "HR",
    name: "Haryana",
    soils: ["Alluvial Soil", "Sandy Soil", "Loamy Soil", "Saline Soil"],
    crops: ["Wheat", "Rice", "Cotton", "Pearl Millet", "Mustard", "Sugarcane", "Basmati Rice"],
    brief:
      "A highly irrigated agricultural state known for wheat, rice, basmati, cotton, mustard, pearl millet, and increasingly mechanized farming.",
  },
  {
    id: "DL",
    name: "Delhi",
    soils: ["Alluvial Soil", "Sandy Loam", "Loamy Soil"],
    crops: ["Tomato", "Brinjal", "Cauliflower", "Cabbage", "Carrot", "Radish", "Okra"],
    brief:
      "Agriculture around the capital is largely peri-urban, with vegetable cultivation, floriculture, horticulture, and protected farming close to urban markets.",
  },
  {
    id: "UK",
    name: "Uttarakhand",
    soils: ["Mountain Soil", "Forest Soil", "Alluvial Soil", "Terai Soil"],
    crops: ["Rice", "Wheat", "Finger Millet", "Maize", "Sugarcane", "Mandarin", "Herbs"],
    brief:
      "Mountain agriculture combines terraced farming and traditional millets with intensive Terai agriculture, horticulture, and medicinal and aromatic plants.",
  },
  {
    id: "UP",
    name: "Uttar Pradesh",
    soils: ["Alluvial Soil", "Sandy Loam", "Clay Loam", "Black Soil"],
    crops: ["Wheat", "Rice", "Sugarcane", "Potato", "Maize", "Pulses", "Mustard"],
    brief:
      "The fertile Gangetic plains support extensive wheat, rice, sugarcane, potato, maize, pulses, and diversified horticultural production.",
  },
  {
    id: "RJ",
    name: "Rajasthan",
    soils: ["Desert/Sandy Soil", "Alluvial Soil", "Red & Yellow Soil", "Saline Soil"],
    crops: ["Pearl Millet", "Mustard", "Chickpea", "Barley", "Maize", "Clusterbean", "Spices"],
    brief:
      "Arid and semi-arid agriculture relies on drought-tolerant crops such as pearl millet, mustard, pulses, clusterbean, and increasingly efficient irrigation.",
  },
  {
    id: "GJ",
    name: "Gujarat",
    soils: ["Black Cotton Soil", "Alluvial Soil", "Sandy Soil", "Saline Soil"],
    crops: ["Cotton", "Groundnut", "Pearl Millet", "Castor", "Maize", "Sorghum", "Gram"],
    brief:
      "Gujarat is known for cotton and groundnut farming, dryland agriculture, oilseeds, horticulture, and its strong dairy cooperative tradition.",
  },
  {
    id: "MP",
    name: "Madhya Pradesh",
    soils: ["Black Soil", "Alluvial Soil", "Red & Yellow Soil"],
    crops: ["Soybean", "Wheat", "Chickpea", "Rice", "Cotton", "Maize", "Mustard"],
    brief:
      "Central India's agricultural landscape is strongly associated with soybean, wheat, chickpea, pulses, oilseeds, cotton, and rainfed farming.",
  },
  {
    id: "CG",
    name: "Chhattisgarh",
    soils: ["Red & Yellow Soil", "Black Soil", "Laterite Soil", "Alluvial Soil"],
    crops: ["Rice", "Maize", "Millets", "Chickpea", "Lentil", "Groundnut", "Oilseeds"],
    brief:
      "Rice is central to Chhattisgarh's agricultural landscape, complemented by millets, pulses, oilseeds, maize, and rainfed farming systems.",
  },
  {
    id: "MH",
    name: "Maharashtra",
    soils: ["Black Cotton Soil", "Laterite Soil", "Red Soil", "Alluvial Soil"],
    crops: ["Sugarcane", "Cotton", "Soybean", "Sorghum", "Pearl Millet", "Chickpea", "Onion"],
    brief:
      "From the Konkan coast to the Deccan plateau, Maharashtra combines sugarcane, cotton, soybean, sorghum, pulses, onions, and major horticultural systems.",
  },
  {
    id: "GA",
    name: "Goa",
    soils: ["Laterite Soil", "Alluvial Soil", "Coastal Sandy Soil"],
    crops: ["Rice", "Coconut", "Cashew", "Arecanut", "Mango", "Groundnut"],
    brief:
      "Goa's compact agricultural landscape is centered on rice paddies, coconut groves, cashew plantations, arecanut, mango, and coastal farming.",
  },
  {
    id: "KA",
    name: "Karnataka",
    soils: ["Red Soil", "Black Soil", "Laterite Soil", "Alluvial Soil"],
    crops: ["Ragi", "Rice", "Maize", "Sorghum", "Pigeonpea", "Groundnut", "Coffee"],
    brief:
      "Karnataka combines dryland millet farming with coffee plantations, rice, maize, pulses, groundnut, horticulture, dairy, and sericulture.",
  },
  {
    id: "KL",
    name: "Kerala",
    soils: ["Laterite Soil", "Alluvial Soil", "Sandy Coastal Soil", "Forest Soil"],
    crops: ["Coconut", "Rubber", "Rice", "Black Pepper", "Cardamom", "Cashew", "Tea"],
    brief:
      "Kerala's humid landscape supports coconut gardens, rubber plantations, rice, black pepper, cardamom, tea, and diverse integrated farming systems.",
  },
  {
    id: "TN",
    name: "Tamil Nadu",
    soils: ["Red Soil", "Black Soil", "Alluvial Soil", "Laterite Soil"],
    crops: ["Rice", "Sugarcane", "Groundnut", "Cotton", "Banana", "Pulses", "Coconut"],
    brief:
      "Tamil Nadu combines irrigated rice cultivation with sugarcane, groundnut, cotton, banana, pulses, coconut, and extensive horticulture.",
  },
  {
    id: "TS",
    name: "Telangana",
    soils: ["Red Sandy Soil", "Black Cotton Soil", "Alluvial Soil", "Red Loamy Soil"],
    crops: ["Rice", "Cotton", "Maize", "Chilli", "Turmeric", "Castor", "Soybean"],
    brief:
      "Telangana's plateau agriculture features extensive rice and cotton cultivation alongside maize, chilli, turmeric, castor, and other commercial crops.",
  },
  {
    id: "AP",
    name: "Andhra Pradesh",
    soils: ["Red Soil", "Black Soil", "Laterite Soil", "Alluvial Soil"],
    crops: ["Rice", "Groundnut", "Cotton", "Pigeonpea", "Blackgram", "Chilli", "Sorghum"],
    brief:
      "Andhra Pradesh combines fertile delta agriculture with dryland farming, producing rice, groundnut, cotton, pulses, chilli, and a wide range of horticultural crops.",
  },
  {
    id: "OD",
    name: "Odisha",
    soils: ["Red Soil", "Laterite Soil", "Alluvial Soil", "Coastal Sandy Soil"],
    crops: ["Rice", "Groundnut", "Mustard", "Horsegram", "Pulses", "Vegetables", "Sugarcane"],
    brief:
      "Rice dominates Odisha's agricultural landscape, supported by pulses, oilseeds, vegetables, groundnut, sugarcane, and integrated rice-fish farming.",
  },
  {
    id: "JH",
    name: "Jharkhand",
    soils: ["Red Soil", "Laterite Soil", "Forest Soil", "Sandy Soil"],
    crops: ["Rice", "Maize", "Wheat", "Chickpea", "Pigeonpea", "Vegetables", "Lac"],
    brief:
      "Rainfed agriculture centers on rice, maize, pulses, vegetables, and horticulture, while lac cultivation connects farming with Jharkhand's forest landscapes.",
  },
  {
    id: "BR",
    name: "Bihar",
    soils: ["Alluvial Soil", "Sandy Loam", "Clay Loam", "Floodplain Soil"],
    crops: ["Rice", "Wheat", "Maize", "Pulses", "Sugarcane", "Litchi", "Vegetables"],
    brief:
      "The fertile Gangetic plains support rice, wheat, maize, pulses, sugarcane, vegetables, and distinctive horticulture including Bihar's famous litchi production.",
  },
  {
    id: "WB",
    name: "West Bengal",
    soils: ["Alluvial Soil", "Laterite Soil", "Red Soil", "Coastal Soil"],
    crops: ["Rice", "Potato", "Jute", "Mustard", "Tea", "Pulses", "Vegetables"],
    brief:
      "West Bengal's diverse agricultural zones produce rice, potato, jute, mustard, vegetables, and the distinctive highland tea of Darjeeling.",
  },
  {
    id: "SK",
    name: "Sikkim",
    soils: ["Brown Hill Soil", "Red Hill Soil", "Forest Soil", "Mountain Soil"],
    crops: ["Large Cardamom", "Maize", "Ginger", "Rice", "Buckwheat", "Orange", "Vegetables"],
    brief:
      "Mountain agriculture in Sikkim is strongly associated with organic farming, large cardamom, ginger, buckwheat, maize, citrus, and off-season vegetables.",
  },
  {
    id: "AS",
    name: "Assam",
    soils: ["Alluvial Soil", "Red & Yellow Soil", "Laterite Soil", "Forest Soil"],
    crops: ["Tea", "Rice", "Rapeseed/Mustard", "Jute", "Sugarcane", "Banana", "Vegetables"],
    brief:
      "Assam's Brahmaputra and Barak valleys support extensive rice cultivation, while its tea gardens, mustard, jute, sugarcane, and horticulture define the wider agricultural landscape.",
  },
  {
    id: "AR",
    name: "Arunachal Pradesh",
    soils: ["Mountain Soil", "Forest Soil", "Alluvial Soil", "Red & Yellow Soil"],
    crops: ["Rice", "Maize", "Millets", "Wheat", "Kiwi", "Orange", "Pineapple"],
    brief:
      "Mountain valleys support rice and maize while the state's varied elevations create opportunities for kiwi, orange, pineapple, and other horticultural crops alongside traditional jhum agriculture.",
  },
  {
    id: "ML",
    name: "Meghalaya",
    soils: ["Red & Yellow Soil", "Forest Soil", "Laterite Soil", "Acidic Hill Soil"],
    crops: ["Rice", "Maize", "Potato", "Pineapple", "Ginger", "Turmeric", "Vegetables"],
    brief:
      "High-rainfall hill agriculture combines rice, maize, potato, pineapple, ginger, turmeric, vegetables, and traditional farming systems adapted to steep terrain.",
  },
  {
    id: "NL",
    name: "Nagaland",
    soils: ["Red & Yellow Soil", "Mountain Soil", "Forest Soil", "Laterite Soil"],
    crops: ["Rice", "Maize", "Millets", "Naga King Chilli", "Ginger", "Turmeric", "Vegetables"],
    brief:
      "Nagaland's mountain agriculture blends rice and maize with millets, Naga King Chilli, ginger, turmeric, vegetables, terrace cultivation, and traditional jhum farming.",
  },
  {
    id: "MN",
    name: "Manipur",
    soils: ["Red & Yellow Soil", "Alluvial Soil", "Mountain Soil"],
    crops: ["Rice", "Maize", "Pulses", "Pineapple", "Orange", "Ginger", "Vegetables"],
    brief:
      "Manipur's agricultural landscape combines rice cultivation in the valley with hill farming, horticulture, citrus, pineapple, vegetables, and integrated livestock-fish systems.",
  },
  {
    id: "MZ",
    name: "Mizoram",
    soils: ["Red & Yellow Soil", "Forest Soil", "Mountain Soil", "Laterite Soil"],
    crops: ["Rice", "Maize", "Ginger", "Turmeric", "Banana", "Pineapple", "Vegetables"],
    brief:
      "Hilly terrain supports rice, maize, ginger, turmeric, banana, pineapple, and other horticultural crops alongside traditional jhum farming and emerging settled agriculture.",
  },
  {
    id: "TR",
    name: "Tripura",
    soils: ["Red & Yellow Soil", "Alluvial Soil", "Laterite Soil", "Forest Soil"],
    crops: ["Rice", "Rubber", "Pineapple", "Tea", "Jute", "Jackfruit", "Bamboo"],
    brief:
      "Tripura combines traditional rice cultivation with major plantation and horticultural crops including rubber, pineapple, tea, jackfruit, jute, and bamboo.",
  },
  {
    id: "CH",
    name: "Chandigarh",
    soils: ["Alluvial Soil", "Loamy Soil", "Sandy Loam"],
    crops: ["Wheat", "Maize", "Vegetables", "Fodder Crops", "Seasonal Horticulture"],
    brief:
      "Chandigarh has a small peri-urban agricultural landscape focused on seasonal crops, vegetables, horticulture, and farming around the city's urban edge.",
  },
  {
    id: "AN",
    name: "Andaman & Nicobar Islands",
    soils: ["Forest Soil", "Alluvial Soil", "Laterite Soil", "Sandy Coastal Soil"],
    crops: ["Coconut", "Arecanut", "Rice", "Banana", "Pineapple", "Black Pepper", "Tapioca"],
    brief:
      "Tropical island agriculture is centered on coconut, arecanut, rice, banana, pineapple, spices, and integrated crop-livestock-fisheries systems.",
  },
  {
    id: "LD",
    name: "Lakshadweep",
    soils: ["Coral Sand", "Sandy Soil", "Alkaline Island Soil"],
    crops: ["Coconut", "Arecanut", "Banana", "Ginger", "Vegetables", "Pulses"],
    brief:
      "Coconut dominates Lakshadweep's island agriculture, supported by backyard horticulture, low-input farming traditions, fisheries, and emerging marine activities such as seaweed cultivation.",
  },
  {
    id: "DN",
    name: "Dadra & Nagar Haveli and Daman & Diu",
    soils: ["Alluvial Soil", "Black Soil", "Red/Forest Soil", "Coastal Soil"],
    crops: ["Rice", "Ragi", "Pulses", "Vegetables", "Mango", "Coconut", "Fruits"],
    brief:
      "The Union Territory combines rainfed and tribal agriculture in Dadra & Nagar Haveli with coastal farming and horticulture across Daman and Diu.",
  },
  {
    id: "PY",
    name: "Puducherry",
    soils: ["Coastal Alluvial Soil", "Sandy Coastal Soil", "Red Loamy Soil", "Saline Soil"],
    crops: ["Rice", "Blackgram", "Banana", "Sugarcane", "Groundnut", "Coconut", "Vegetables"],
    brief:
      "Puducherry's coastal agricultural landscape is centered on rice, blackgram, sugarcane, banana, groundnut, coconut, and diversified small-farm horticulture.",
  },
];