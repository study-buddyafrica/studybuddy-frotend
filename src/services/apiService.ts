import axios, { type AxiosInstance, type AxiosResponse } from "axios";
import { FHOST } from "@/lib/authHelpers";
import { authStorage } from "@/lib/authStorage";

export class Api {
  public api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: FHOST,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.api.interceptors.request.use(
      (config) => {
        const token = authStorage.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      },
    );
  }

  async get<T = unknown>(url: string): Promise<AxiosResponse<T>> {
    try {
      const response = await this.api.get<T>(url);
      return response;
    } catch (error: any) {
      console.error(
        "GET request failed:",
        error.response?.data || error.message,
      );
      throw error;
    }
  }

  async post<T = unknown, D = unknown>(
    url: string,
    data?: D,
  ): Promise<AxiosResponse<T>> {
    try {
      const response = await this.api.post<T>(url, data);
      return response;
    } catch (error: any) {
      console.error(
        "POST request failed:",
        error.response?.data || error.message,
      );
      throw error;
    }
  }
}

export const apiService = new Api();
export default apiService;
