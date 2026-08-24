import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const getMetadata = async () => {
  const response = await api.get('/metadata');
  return response.data;
};

export const predictYield = async (payload) => {
  const response = await api.post('/predict', payload);
  return response.data;
};

export const getMetrics = async () => {
  const response = await api.get('/metrics');
  return response.data;
};

export const getFeatureImportance = async () => {
  const response = await api.get('/feature-importance');
  return response.data;
};

export const getAnalytics = async () => {
  const response = await api.get('/analytics');
  return response.data;
};

export default api;
