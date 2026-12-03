import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { authStorage } from "@/lib/authStorage";
import type { DecodedToken, CheckUserResponse } from "@/types/auth";

const rawApiUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" && window.location?.origin
    ? window.location.origin
    : "http://127.0.0.1:8000");

export const FHOST = rawApiUrl.replace(/\/api\/?$/, "");

export const checkUser = async (email: string): Promise<CheckUserResponse> => {
  const serverUrl = `${FHOST}/api/auth/check_user/`;

  try {
    const response = await axios.post<CheckUserResponse>(serverUrl, { email });
    const responseData = response.data;

    if (responseData !== null && responseData !== undefined) {
      return responseData;
    }
    return { error: "User not found" };
  } catch (error: any) {
    console.error("Error checking email:", error);
    if (error?.response?.data?.message) {
      return { error: error.response.data.message };
    }
    return { error: "An unknown error occurred" };
  }
};

export const decodeJwtToken = <T = DecodedToken>(token: string): T | null => {
  try {
    const decoded = jwtDecode<T>(token);
    return decoded;
  } catch (error) {
    console.error("Invalid token", error);
    return null;
  }
};

export const refreshAccessToken = async (): Promise<string> => {
  const refreshToken = authStorage.getRefreshToken();
  if (!refreshToken) throw new Error("No refresh token, Please login again");

  const response = await axios.post<{ access: string }>(
    `${FHOST}/api/token/refresh/`,
    {
      refresh: refreshToken,
    },
  );

  const newAccessToken = response.data.access;
  authStorage.setTokens(newAccessToken, refreshToken);
  return newAccessToken;
};
