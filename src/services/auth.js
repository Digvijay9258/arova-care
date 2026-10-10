import api, {
  clearAuthTokens,
  setAuthTokens,
  setStoredUser,
} from "../lib/api";

export const registerUser = async ({
  email,
  password,
  role,
}) => {
  const response = await api.post("/auth/register/", {
    email,
    password,
    role,
  });

  return response.data;
};

export const loginUser = async ({
  email,
  password,
}) => {
  const response = await api.post("/auth/login/", {
    email,
    password,
  });

  const {
    access,
    refresh,
    session_id: sessionId,
  } = response.data;

  setAuthTokens({
    access,
    refresh,
    sessionId,
  });

  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me/");

  setStoredUser(response.data);

  return response.data;
};

export const logoutUser = async () => {
  const refresh = localStorage.getItem("arova_refresh_token");

  try {
    if (refresh) {
      await api.post("/auth/logout/", {
        refresh,
      });
    }
  } finally {
    clearAuthTokens();
  }
};