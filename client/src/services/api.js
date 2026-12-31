
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

let accessToken = null;
let authFailureHandler = null;
let refreshPromise = null;

// Store the latest access token
export const setApiAccessToken = (token) => {
  accessToken = token;
};

// Handle failed session restoration
export const setAuthFailureHandler = (handler) => {
  authFailureHandler = handler;
};

// Refresh the access token using the HttpOnly cookie
export const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = api
      .post('/auth/refresh')
      .then((response) => {
        const newToken = response.data.accessToken;

        if (!newToken) {
          throw new Error('Access token missing from refresh response.');
        }

        setApiAccessToken(newToken);

        return response.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

// Attach access token to requests
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

// Automatically refresh expired access tokens
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/')
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const data = await refreshAccessToken();

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      setApiAccessToken(null);
      authFailureHandler?.();

      return Promise.reject(refreshError);
    }
  }
);

export default api;
