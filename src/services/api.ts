import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("krushiraah_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const authService = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),
  signup: (email: string, password: string) =>
    api.post("/auth/signup", { email, password }),
  updateProfile: (data: { name?: string; mobile_number?: string; location?: string; profile_picture?: string }) =>
    api.put("/auth/profile", data),
};

// Disease Detection
export interface DiseasePrediction {
  status: "quality_rejected" | "needs_selection" | "complete";
  reason?: string; // If rejected
  detection_id?: number;
  candidates?: { index: number; species: string; confidence: number }[]; // If needs_selection
  
  // If complete
  diagnosis?: string;
  crop?: string;
  confidence_band?: "green" | "yellow" | "gray";
  prediction_source?: "specialist" | "gemini" | "ensemble";
  visual_evidence?: string[];
  top_predictions?: { label: string; confidence: number }[];
  severity?: string;
  recommended_action?: string;
  expert_recommended?: boolean;
  agreement_status?: string;
}

export const diseaseService = {
  predict: (file: File, selectedLeafIndex?: number, cropName?: string, language?: string) => {
    const formData = new FormData();
    formData.append("file", file);
    if (selectedLeafIndex !== undefined) {
      formData.append("selected_leaf_index", selectedLeafIndex.toString());
    }
    if (cropName) {
      formData.append("crop_name", cropName);
    }
    if (language) {
      formData.append("language", language);
    }
    return api.post<DiseasePrediction>("/disease/predict", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
  translateResult: (data: any, language: string) => {
    return api.post<any>("/disease/translate", {
      data: data,
      target_language: language,
    });
  },
};

// Crop Recommendation
export interface CropInput {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  temperature_unit?: string;
  rainfall_unit?: string;
}

export interface CropRecommendationItem {
  crop: string;
  confidence: number;
}

export interface CropResponse {
  recommendations: CropRecommendationItem[];
}

export const cropService = {
  predict: (data: CropInput) => api.post<CropResponse>("/recommendation/predict", data),
};

// Market Prices
export const marketService = {
  getPrices: (params?: {state?: string; district?: string; commodity?: string; sort?: string; page?: number; limit?: number}) =>
    api.get("/market/prices", { params }),
  getTrend: (params: {commodity: string; state?: string; market?: string; days?: number}) =>
    api.get("/market/trend", { params }),
  getNearest: (params?: {state?: string; district?: string}) =>
    api.get("/market/nearest", { params }),
  compareMarkets: (params: {commodity: string; markets: string}) =>
    api.get("/market/compare", { params }),
  exportCsv: (params?: {state?: string; district?: string; commodity?: string; sort?: string}) =>
    api.get("/market/export", { params, responseType: "blob" }),
  resolveLocation: () =>
    api.get("/market/location/resolve"),
};

// Chat
export interface ChatHistoryMessage {
  role: "user" | "bot";
  text: string;
}

export const chatService = {
  sendMessage: (message: string, history: ChatHistoryMessage[]) =>
    api.post<{ reply: string }>("/chat/message", { message, history }),
};

// Experts
export interface ExpertData {
  name: string;
  phone: string;
  languages: string[];
  specialization: string[];
  rating: number;
}

export const expertService = {
  list: (params?: Record<string, any>) => api.get("/experts/", { params }),
  get: (id: number) => api.get(`/experts/${id}`),
  create: (data: ExpertData) => api.post("/experts/", data),
  update: (id: number, data: Partial<ExpertData & { is_active: boolean }>) =>
    api.put(`/experts/${id}`, data),
  delete: (id: number) => api.delete(`/experts/${id}`),
};

// Consultation Queries
export interface QueryCreateData {
  farmer_id: number;
  expert_id: number;
  problem_type: string;
  description: string;
  image_url: string;
}

export const queryService = {
  list: (params?: Record<string, any>) => api.get("/queries/", { params }),
  get: (id: number) => api.get(`/queries/${id}`),
  create: (data: QueryCreateData) => api.post("/queries/", data),
  updateStatus: (id: number, status: string) =>
    api.patch(`/queries/${id}/status`, { status }),
};

// Image Upload (Cloudinary via backend)
export const uploadService = {
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post<{ image_url: string }>("/upload/image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

// ---------------------------------------------------------------------------
// Marketplace
// ---------------------------------------------------------------------------

export interface MarketplaceTag {
  id: number;
  name: string;
}

export interface VendorBrief {
  id: number;
  display_name: string;
  phone: string;
  whatsapp: string;
  state: string;
  district: string;
}

export interface VendorProfileData {
  display_name: string;
  phone: string;
  whatsapp: string;
  state: string;
  district: string;
}

export interface VendorProfileOut extends VendorProfileData {
  id: number;
  user_id: number;
}

export interface MarketplaceListing {
  id: number;
  vendor_id: number;
  title: string;
  description: string;
  price: number;
  condition: string;
  state: string;
  district: string;
  status: string;
  images: string[];
  tags: MarketplaceTag[];
  vendor: VendorBrief;
  created_at: string;
  expires_at: string;
}

export interface PaginatedListings {
  items: MarketplaceListing[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ListingCreateData {
  title: string;
  description: string;
  price: number;
  condition: string;
  state: string;
  district: string;
  images: string[];
  tag_names: string[];
}

export interface ListingUpdateData {
  title?: string;
  description?: string;
  price?: number;
  condition?: string;
  state?: string;
  district?: string;
  images?: string[];
  tag_names?: string[];
}

export interface ListingFilters {
  q?: string;
  tags?: string;
  state?: string;
  min_price?: number;
  max_price?: number;
  condition?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export const marketplaceService = {
  // Listings
  listListings: (filters: ListingFilters = {}) =>
    api.get<PaginatedListings>("/marketplace/listings", { params: filters }),
  getListing: (id: number) =>
    api.get<MarketplaceListing>(`/marketplace/listings/${id}`),
  createListing: (data: ListingCreateData) =>
    api.post<MarketplaceListing>("/marketplace/listings", data),
  updateListing: (id: number, data: ListingUpdateData) =>
    api.put<MarketplaceListing>(`/marketplace/listings/${id}`, data),
  deleteListing: (id: number) =>
    api.delete(`/marketplace/listings/${id}`),
  updateListingStatus: (id: number, status: string) =>
    api.patch<MarketplaceListing>(`/marketplace/listings/${id}/status`, { status }),

  // My listings
  getMyListings: () =>
    api.get<MarketplaceListing[]>("/marketplace/my-listings"),

  // Tags
  getTags: () =>
    api.get<MarketplaceTag[]>("/marketplace/tags"),

  // Vendor profile
  getVendorProfile: () =>
    api.get<VendorProfileOut | null>("/marketplace/vendor-profile"),
  upsertVendorProfile: (data: VendorProfileData) =>
    api.post<VendorProfileOut>("/marketplace/vendor-profile", data),

  // Reference data
  getStates: () =>
    api.get<string[]>("/marketplace/states"),

  // Admin
  adminListAll: (statusFilter?: string) =>
    api.get<MarketplaceListing[]>("/marketplace/admin/listings", {
      params: statusFilter ? { status_filter: statusFilter } : {},
    }),
  adminDelete: (id: number) =>
    api.delete(`/marketplace/admin/listings/${id}`),
};

// ---------------------------------------------------------------------------
// Farm — Crop Cycles & Harvests
// ---------------------------------------------------------------------------

export interface HarvestLogData {
  id: number;
  crop_cycle_id: number;
  harvest_date: string;
  quantity_kg: number;
  quality_grade: string;
  price_per_kg: number;
  buyer_name: string;
  notes: string;
  created_at: string;
}

export interface CropCycleData {
  id: number;
  user_id: number;
  crop_name: string;
  field_area_acres: number;
  sowing_date: string | null;
  expected_harvest_date: string | null;
  actual_harvest_date: string | null;
  season: string;
  state: string;
  district: string;
  status: string;
  notes: string;
  created_at: string;
  harvests: HarvestLogData[];
  total_yield_kg: number;
  total_revenue: number;
}

export interface CropCycleCreateData {
  crop_name: string;
  field_area_acres: number;
  sowing_date?: string;
  expected_harvest_date?: string;
  season: string;
  state: string;
  district: string;
  notes: string;
}

export interface CropCycleUpdateData {
  crop_name?: string;
  field_area_acres?: number;
  sowing_date?: string;
  expected_harvest_date?: string;
  actual_harvest_date?: string;
  season?: string;
  state?: string;
  district?: string;
  status?: string;
  notes?: string;
}

export interface HarvestCreateData {
  harvest_date?: string;
  quantity_kg: number;
  quality_grade: string;
  price_per_kg: number;
  buyer_name: string;
  notes: string;
}

export const farmService = {
  createCrop: (data: CropCycleCreateData) =>
    api.post<CropCycleData>("/farm/crops", data),
  listCrops: (params?: Record<string, string>) =>
    api.get<CropCycleData[]>("/farm/crops", { params }),
  getCrop: (id: number) =>
    api.get<CropCycleData>(`/farm/crops/${id}`),
  updateCrop: (id: number, data: CropCycleUpdateData) =>
    api.put<CropCycleData>(`/farm/crops/${id}`, data),
  deleteCrop: (id: number) =>
    api.delete(`/farm/crops/${id}`),

  createHarvest: (cropId: number, data: HarvestCreateData) =>
    api.post<HarvestLogData>(`/farm/crops/${cropId}/harvests`, data),
  listHarvests: (cropId: number) =>
    api.get<HarvestLogData[]>(`/farm/crops/${cropId}/harvests`),
  deleteHarvest: (id: number) =>
    api.delete(`/farm/harvests/${id}`),
};

// ---------------------------------------------------------------------------
// Analytics
// ---------------------------------------------------------------------------

export interface FarmSummary {
  total_crops: number;
  active_crops: number;
  total_yield_kg: number;
  total_revenue: number;
  total_diseases_detected: number;
  total_consultations: number;
  total_listings: number;
  total_sold: number;
}

export interface TimelinePoint {
  month: string;
  yield_kg: number;
  revenue: number;
}

export interface RevenueBreakdownItem {
  crop_name: string;
  revenue: number;
  expenses: number;
}

export interface DiseaseStatsItem {
  disease_name: string;
  count: number;
}

export interface CropDistributionItem {
  crop_name: string;
  area_acres: number;
  percentage: number;
}

export interface ConsultationStatsItem {
  problem_type: string;
  count: number;
}

export interface MarketplaceStatsOut {
  total_listings: number;
  active_listings: number;
  sold_listings: number;
  expired_listings: number;
  total_revenue: number;
}

export const analyticsService = {
  getSummary: () =>
    api.get<FarmSummary>("/analytics/summary"),
  getYieldTimeline: (months = 12) =>
    api.get<TimelinePoint[]>("/analytics/yield-timeline", { params: { months } }),
  getRevenueBreakdown: () =>
    api.get<RevenueBreakdownItem[]>("/analytics/revenue-breakdown"),
  getDiseaseStats: () =>
    api.get<DiseaseStatsItem[]>("/analytics/disease-stats"),
  getCropDistribution: () =>
    api.get<CropDistributionItem[]>("/analytics/crop-distribution"),
  getMarketplaceStats: () =>
    api.get<MarketplaceStatsOut>("/analytics/marketplace-stats"),
  getConsultationStats: () =>
    api.get<ConsultationStatsItem[]>("/analytics/consultation-stats"),
  exportCsv: (type = "all") =>
    api.get("/analytics/export/csv", { params: { export_type: type }, responseType: "blob" }),
};

export default api;
