import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import { FHOST } from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";

const apiClient: AxiosInstance = axios.create({
  baseURL: FHOST,
});

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const attachInterceptors = (client: AxiosInstance) => {
  // Attach access token from memory
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = authStorage.getAccessToken();
      if (
        token &&
        !config.headers.Authorization &&
        !config.url?.includes("/api/token/refresh/")
      ) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  // On 401 → try one silent refresh, then retry. If refresh fails → reject.
  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as RetryConfig;

      if (
        error.response?.status === 401 &&
        originalRequest &&
        !originalRequest._retry &&
        !originalRequest.url?.includes("/api/token/refresh/") &&
        !originalRequest.url?.includes("/api/token/request/") &&
        !originalRequest.url?.includes("/api/login/")
      ) {
        originalRequest._retry = true;

        try {
          const refreshToken = authStorage.getRefreshToken();
          if (!refreshToken) {
            throw new Error("No refresh token available");
          }

          const refreshRes = await axios.post<{ access?: string }>(
            `${FHOST}/api/token/refresh/`,
            {
              refresh: refreshToken,
            },
          );

          const newAccessToken = refreshRes.data.access;
          if (!newAccessToken) {
            throw new Error("No access token in refresh response");
          }

          authStorage.setTokens(newAccessToken, refreshToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return client(originalRequest);
        } catch (refreshError) {
          authStorage.clearTokens();
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    },
  );
};

attachInterceptors(apiClient);
attachInterceptors(axios);

export default apiClient;
export { apiClient };
