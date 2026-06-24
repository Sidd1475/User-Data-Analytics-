import axios from 'axios';

const rawUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const API_BASE_URL = rawUrl.endsWith('/api') ? rawUrl : `${rawUrl}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getStats = async () => {
  try {
    const response = await api.get('/stats');
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};

export const getSessions = async () => {
  try {
    const response = await api.get('/sessions');
    return response.data;
  } catch (error) {
    console.error('Error fetching sessions:', error);
    throw error;
  }
};

export const getSessionJourney = async (sessionId) => {
  try {
    const response = await api.get(`/sessions/${sessionId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching journey for session ${sessionId}:`, error);
    throw error;
  }
};

export const getSessionDetails = getSessionJourney;

export const getHeatmapData = async (pageUrl) => {
  try {
    const response = await api.get(`/heatmap`, {
      params: { pageUrl },
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching heatmap for page ${pageUrl}:`, error);
    throw error;
  }
};

export default api;
