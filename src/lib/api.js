import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

let isRefreshing = false;
let refreshSubscribers = [];

export const getAccessToken = () => {
  return localStorage.getItem("arova_access_token");
};

export const getRefreshToken = () => {
  return localStorage.getItem("arova_refresh_token");
};

export const setAuthTokens = ({
  access,
  refresh,
  sessionId,
}) => {
  if (access) {
    localStorage.setItem("arova_access_token", access);
  }

  if (refresh) {
    localStorage.setItem("arova_refresh_token", refresh);
  }

  if (sessionId) {
    localStorage.setItem("arova_session_id", sessionId);
  }
};

export const clearAuthTokens = () => {
  localStorage.removeItem("arova_access_token");
  localStorage.removeItem("arova_refresh_token");
  localStorage.removeItem("arova_session_id");
  localStorage.removeItem("arova_user");
};

export const getStoredUser = () => {
  const user = localStorage.getItem("arova_user");

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user);
  } catch {
    localStorage.removeItem("arova_user");
    return null;
  }
};

export const setStoredUser = (user) => {
  if (!user) {
    localStorage.removeItem("arova_user");
    return;
  }

  localStorage.setItem("arova_user", JSON.stringify(user));
};

const subscribeToRefresh = (callback) => {
  refreshSubscribers.push(callback);
};

const notifyRefreshSubscribers = (token) => {
  refreshSubscribers.forEach((callback) => {
    callback(token);
  });

  refreshSubscribers = [];
};

const refreshAccessToken = async () => {
  const refresh = getRefreshToken();

  if (!refresh) {
    throw new Error("No refresh token available.");
  }

  const response = await axios.post(
    `${API_BASE_URL}/auth/refresh/`,
    {
      refresh,
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 15000,
    },
  );

  const {
    access,
    session_id: sessionId,
  } = response.data;

  if (!access) {
    throw new Error("Refresh response did not contain an access token.");
  }

  setAuthTokens({
    access,
    sessionId,
  });

  return access;
};

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (!error.response) {
      return Promise.reject(error);
    }

    const status = error.response.status;

    if (
      status !== 401 ||
      originalRequest?._retry ||
      originalRequest?.url?.includes("/auth/login/") ||
      originalRequest?.url?.includes("/auth/refresh/") ||
      originalRequest?.url?.includes("/auth/logout/")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        subscribeToRefresh((newToken) => {
          if (!newToken) {
            reject(error);
            return;
          }

          originalRequest.headers.Authorization = `Bearer ${newToken}`;

          resolve(api(originalRequest));
        });
      });
    }

    isRefreshing = true;

    try {
      const newAccessToken = await refreshAccessToken();

      notifyRefreshSubscribers(newAccessToken);

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      notifyRefreshSubscribers(null);
      clearAuthTokens();

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;