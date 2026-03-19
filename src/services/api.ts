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
  sendMessage: (message: string, history: ChatHistoryMessage[], language: string) =>
    api.post<{ reply: string }>("/chat/message", { message, history, language }),
};

export default api;
