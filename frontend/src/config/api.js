// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

export const API_ENDPOINTS = {
  // Places
  searchPlaces: `${API_BASE_URL}/api/places/search`,
  
  // Trips
  planTrip: `${API_BASE_URL}/api/plan-trip`,
  getPredefinedTrip: (tripId) => `${API_BASE_URL}/api/predefined-trips/${tripId}`,
};

export default API_ENDPOINTS;
