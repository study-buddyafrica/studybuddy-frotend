// src/services/authStorage.js
// Access token lives ONLY in memory.
// Refresh token lives in sessionStorage (dies when tab closes).
// localStorage is never used for tokens again.
// All browser storage access is SSR-safe guarded with typeof window !== 'undefined'.

let accessToken = null;

const isBrowser = typeof window !== "undefined";

export const authStorage = {
  setTokens(access, refresh) {
    accessToken = access || null;

    if (!isBrowser) return;

    if (refresh) {
      sessionStorage.setItem("refresh_token", refresh);
    } else {
      sessionStorage.removeItem("refresh_token");
    }

    // Clean up any leftover localStorage tokens so old code cannot resurrect them
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  },

  getAccessToken() {
    return accessToken;
  },

  getRefreshToken() {
    if (!isBrowser) return null;
    return sessionStorage.getItem("refresh_token");
  },

  // --- User Info Helpers ---
  getUserInfo() {
    if (!isBrowser) return null;
    try {
      const info = localStorage.getItem("userInfo");
      return info ? JSON.parse(info) : null;
    } catch {
      return null;
    }
  },

  setUserInfo(info) {
    if (!isBrowser) return;
    if (info) {
      localStorage.setItem("userInfo", JSON.stringify(info));
    } else {
      localStorage.removeItem("userInfo");
    }
  },

  // Complete cleanup on logout or auth failure
  clearTokens() {
    accessToken = null;
    if (!isBrowser) return;
    sessionStorage.removeItem("refresh_token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("userInfo");
  },

  isAuthenticated() {
    return Boolean(accessToken);
  },

  hasStoredSession() {
    if (!isBrowser) return false;
    return Boolean(sessionStorage.getItem("refresh_token"));
  },
};
