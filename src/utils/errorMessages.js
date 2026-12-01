const HTML_ERROR_MESSAGE =
  "Service temporarily unavailable. Please try again later.";

export const sanitizeApiErrorMessage = (message, fallback) => {
  const fallbackMessage = fallback || "Something went wrong";
  if (message == null || message === "") return fallbackMessage;

  const safeMessage = String(message);
  if (/<!|<html\b/i.test(safeMessage)) return HTML_ERROR_MESSAGE;

  return safeMessage;
};

export const getApiErrorMessage = (
  error,
  fallback = "Something went wrong",
) => {
  const data = error?.response?.data;
  if (data == null || data === "") {
    return sanitizeApiErrorMessage(error?.message, fallback);
  }

  if (typeof data === "string") {
    return sanitizeApiErrorMessage(data, fallback);
  }

  if (typeof data === "object") {
    const firstError = Array.isArray(data.errors) ? data.errors[0] : null;
    const message =
      data.detail ||
      data.message ||
      data.error ||
      firstError?.detail ||
      firstError?.message;

    if (message != null && message !== "") {
      return sanitizeApiErrorMessage(message, fallback);
    }

    try {
      return sanitizeApiErrorMessage(JSON.stringify(data), fallback);
    } catch {
      return fallback;
    }
  }

  return sanitizeApiErrorMessage(data, fallback);
};
