import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('API Error:', err?.response?.status, err?.config?.url);
    return Promise.reject(err);
  }
);

export const tourismAPI = {
  getStats: () => api.get('/tourism/stats'),
  getDestinations: (params) => api.get('/tourism/destinations', { params }),
  getCountries: () => api.get('/tourism/countries'),
  getTrends: (params) => api.get('/tourism/trends', { params }),
  getSeasonal: (params) => api.get('/tourism/seasonal', { params }),
};

export const placesAPI = {
  search: (query) => api.get('/places/search', { params: { query } }),
  getDetails: (placeId) => api.get(`/places/details/${placeId}`),
  getNearby: (lat, lng) => api.get('/places/nearby', { params: { lat, lng } }),
};

export const chatAPI = {
  send: (message, history) => api.post('/chat', { message, history }),
};

export const forecastAPI = {
  predict: (destination, periods) => api.get('/forecast/predict', { params: { destination, periods } }),
  seasonal: (destination) => api.get('/forecast/seasonal', { params: { destination } }),
};

export const analyzeAPI = {
  touristFlow:    (data)                    => api.post('/analyze/tourist-flow', { data }),
  demandForecast: (destination, monthlyData) => api.post('/analyze/demand-forecast', { destination, monthlyData }),
};

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  signup: (data) => api.post('/auth/signup', data),
  me: () => api.get('/auth/me'),
  addFavorite: (destination) => api.post('/auth/favorites', { destination }),
  removeFavorite: (destination) => api.delete(`/auth/favorites/${destination}`),
};

export default api;
