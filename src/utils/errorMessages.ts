const HTML_ERROR_MESSAGE =
  "Service temporarily unavailable. Please try again later.";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const sanitizeApiErrorMessage = (
  message: unknown,
  fallback?: string,
): string => {
  const fallbackMessage = fallback || "Something went wrong";
  if (message == null || message === "") return fallbackMessage;

  const safeMessage = String(message);
  if (/<!|<html\b/i.test(safeMessage)) return HTML_ERROR_MESSAGE;

  return safeMessage;
};

export const getApiErrorMessage = (
  error: unknown,
  fallback = "Something went wrong",
): string => {
  const errorRecord = isRecord(error) ? error : null;
  const response =
    errorRecord && isRecord(errorRecord.response) ? errorRecord.response : null;
  const data = response?.data;
  if (data == null || data === "") {
    return sanitizeApiErrorMessage(errorRecord?.message, fallback);
  }

  if (typeof data === "string") {
    return sanitizeApiErrorMessage(data, fallback);
  }

  if (isRecord(data)) {
    const firstError = Array.isArray(data.errors) ? data.errors[0] : null;
    const firstErrorRecord = isRecord(firstError) ? firstError : null;
    const message =
      data.detail ||
      data.message ||
      data.error ||
      firstErrorRecord?.detail ||
      firstErrorRecord?.message;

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
