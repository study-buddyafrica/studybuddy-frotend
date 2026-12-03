import axios, { type AxiosResponse } from "axios";
import { FHOST } from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";

export interface AuthTokenData {
  access?: string;
  refresh?: string;
  [key: string]: unknown;
}

export const authService = {
  login: async (
    email: string,
    password: string,
  ): Promise<AxiosResponse<AuthTokenData>> => {
    try {
      const response = await axios.post<AuthTokenData>(
        `${FHOST}/api/token/request/`,
        {
          email,
          password,
        },
      );

      const data = response.data;
      const access = data.access;
      const refresh = data.refresh;

      if (!access) {
        throw new Error("No access token received");
      }

      authStorage.setTokens(access, refresh || null);
      return response;
    } catch (error: any) {
      console.error("Login failed:", error.response?.data || error.message);
      throw error;
    }
  },

  refreshToken: async (): Promise<string> => {
    const refreshToken = authStorage.getRefreshToken();

    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    try {
      const response = await axios.post<AuthTokenData>(
        `${FHOST}/api/token/refresh/`,
        {
          refresh: refreshToken,
        },
      );

      const newAccessToken = response.data.access;

      if (!newAccessToken) {
        throw new Error("No access token in refresh response");
      }

      authStorage.setTokens(newAccessToken, refreshToken);
      return newAccessToken;
    } catch (error: any) {
      console.error(
        "Token refresh failed:",
        error.response?.data || error.message,
      );
      const status = error.response?.status;
      if (status === 400 || status === 401 || status === 403) {
        authStorage.clearTokens();
      }
      throw error;
    }
  },

  logout: (): void => {
    authStorage.clearTokens();
    if (typeof window !== "undefined") {
      localStorage.removeItem("userInfo");
    }
  },

  getAccessToken: (): string | null => authStorage.getAccessToken(),
  getRefreshToken: (): string | null => authStorage.getRefreshToken(),
  isAuthenticated: (): boolean => authStorage.isAuthenticated(),
};

export default authService;
