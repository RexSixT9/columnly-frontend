import axios from 'axios';
import { getAccessToken } from '@/lib/tokenStore';

export const columnlyApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

columnlyApi.interceptors.request.use((config) => {
  const token = getAccessToken();
  // Refresh uses the cookie; a stale bearer header must not block renewal.
  const isRefresh = config.url?.includes('/auth/refresh-token');

  if (token && !isRefresh) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
