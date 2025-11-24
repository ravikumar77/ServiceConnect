import { useEffect, useState } from 'react';

export interface Location {
  latitude: number;
  longitude: number;
  loading: boolean;
  error: string | null;
}

export function useGeolocation(): Location {
  const [location, setLocation] = useState<Location>({
    latitude: 0,
    longitude: 0,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation(prev => ({
        ...prev,
        loading: false,
        error: 'Geolocation not supported',
      }));
      return;
    }

    const successCallback = (position: GeolocationPosition) => {
      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        loading: false,
        error: null,
      });
    };

    const errorCallback = (error: GeolocationPositionError) => {
      let errorMsg = 'Unable to get location';
      if (error.code === error.PERMISSION_DENIED) {
        errorMsg = 'Location permission denied. Enable location access to use local search.';
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        errorMsg = 'Location unavailable';
      } else if (error.code === error.TIMEOUT) {
        errorMsg = 'Location request timed out';
      }
      
      setLocation(prev => ({
        ...prev,
        loading: false,
        error: errorMsg,
      }));
    };

    navigator.geolocation.getCurrentPosition(successCallback, errorCallback, {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 300000, // Cache location for 5 minutes
    });
  }, []);

  return location;
}
