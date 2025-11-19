import * as Location from 'expo-location';

export interface LocationData {
  latitude: number;
  longitude: number;
  countryCode: string | null;
  city?: string | null;
}

export const LocationService = {
  async requestPermissions(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  },

  async getCurrentLocation(): Promise<LocationData | null> {
    try {
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      
      // Reverse geocode to get country code
      const reverseGeocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      const countryCode = reverseGeocode[0]?.isoCountryCode || null;
      const city = reverseGeocode[0]?.city || reverseGeocode[0]?.region || null;

      return { latitude, longitude, countryCode, city };
    } catch (error) {
      console.error("Error getting location:", error);
      return null;
    }
  }
};
