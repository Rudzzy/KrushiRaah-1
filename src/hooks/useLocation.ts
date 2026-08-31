import { useState, useEffect } from "react";
import { marketService } from "@/services/api";

export interface LocationData {
  state: string;
  district: string;
  city: string;
  source: string;
}

// Module-level cache to prevent multiple fetches across components
let cachedLocation: LocationData | null = null;
let fetchPromise: Promise<LocationData> | null = null;

export const useLocation = () => {
  const [location, setLocation] = useState<LocationData | null>(cachedLocation);
  const [loading, setLoading] = useState<boolean>(!cachedLocation);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (cachedLocation) {
      setLocation(cachedLocation);
      setLoading(false);
      return;
    }

    if (!fetchPromise) {
      fetchPromise = marketService.resolveLocation()
        .then((res) => {
          cachedLocation = res.data;
          return res.data;
        })
        .catch((err) => {
          console.error("Failed to resolve location from IP", err);
          // Fallback location as per requirements
          const fallback: LocationData = {
            state: "",
            district: "",
            city: "Unknown Location",
            source: "error"
          };
          cachedLocation = fallback;
          return fallback;
        });
    }

    fetchPromise.then((data) => {
      setLocation(data);
      setLoading(false);
    }).catch((err) => {
      setError(err);
      setLoading(false);
    });

  }, []);

  return { location, loading, error };
};
