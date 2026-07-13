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
};

// Disease Detection
export const diseaseService = {
  predict: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/disease/predict", formData, {
      headers: { "Content-Type": "multipart/form-data" },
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
}

export const cropService = {
  predict: (data: CropInput) => api.post("/recommendation/predict", data),
};

// Market Prices
export const marketService = {
  getPrices: () => api.get("/market/prices"),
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

export default api;
