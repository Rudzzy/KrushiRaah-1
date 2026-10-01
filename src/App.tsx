import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ThemeProvider } from "@/components/theme-provider";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Atlas from "./pages/Atlas";
import DiseaseDetection from "./pages/DiseaseDetection";
import CropRecommendation from "./pages/CropRecommendation";
import MarketPrices from "./pages/MarketPrices";
import AnalysisService from "./pages/AnalysisService";
import NewsSchemes from "./pages/NewsSchemes";
import NotFound from "./pages/NotFound";
import StateDetail from "./pages/StateDetail";
import OperatorLogin from "./pages/OperatorLogin";
import OperatorDashboard from "./pages/OperatorDashboard";
import ExpertConsultation from "./pages/ExpertConsultation";
import Marketplace from "./pages/Marketplace";
import ListingDetail from "./pages/ListingDetail";
import CreateListing from "./pages/CreateListing";
import MyListings from "./pages/MyListings";
import MyFarm from "./pages/MyFarm";
import { OperatorProtectedRoute } from "@/components/OperatorProtectedRoute";
import { LanguageSelectorModal } from "@/components/LanguageSelectorModal";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
    <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <LanguageSelectorModal />
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/atlas" element={<ProtectedRoute><Atlas /></ProtectedRoute>} />
              <Route path="/state/:stateId" element={<ProtectedRoute><StateDetail /></ProtectedRoute>} />
              <Route path="/disease" element={<ProtectedRoute><DiseaseDetection /></ProtectedRoute>} />
              <Route path="/recommendation" element={<ProtectedRoute><CropRecommendation /></ProtectedRoute>} />
              <Route path="/market" element={<ProtectedRoute><MarketPrices /></ProtectedRoute>} />
              <Route path="/analysis" element={<ProtectedRoute><AnalysisService /></ProtectedRoute>} />
              <Route path="/news" element={<ProtectedRoute><NewsSchemes /></ProtectedRoute>} />
              <Route path="/consultation" element={<ProtectedRoute><ExpertConsultation /></ProtectedRoute>} />
              {/* Marketplace routes */}
              <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
              <Route path="/marketplace/new" element={<ProtectedRoute><CreateListing /></ProtectedRoute>} />
              <Route path="/marketplace/edit/:id" element={<ProtectedRoute><CreateListing /></ProtectedRoute>} />
              <Route path="/marketplace/:id" element={<ProtectedRoute><ListingDetail /></ProtectedRoute>} />
              <Route path="/my-listings" element={<ProtectedRoute><MyListings /></ProtectedRoute>} />
              <Route path="/my-farm" element={<ProtectedRoute><MyFarm /></ProtectedRoute>} />
              {/* Operator */}
              <Route path="/operator" element={<OperatorLogin />} />
              <Route path="/operator/dashboard" element={<OperatorProtectedRoute><OperatorDashboard /></OperatorProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
  </ThemeProvider>
);

export default App;
