import {
  getApiErrorMessage,
  sanitizeApiErrorMessage,
} from "@/utils/errorMessages";

describe("API error messages", () => {
  it("replaces HTML response bodies with a friendly message", () => {
    const message: string = getApiErrorMessage({
      response: { data: "<!doctype html><html><body>Not Found</body></html>" },
    });
    expect(message).toBe("Service temporarily unavailable. Please try again later.");
  });

  it("replaces HTML nested in API error fields", () => {
    expect(
      sanitizeApiErrorMessage(
        "API error: <html><body>Not Found</body></html>",
        "Could not load data.",
      ),
    ).toBe("Service temporarily unavailable. Please try again later.");
  });

  it("preserves ordinary API error messages", () => {
    expect(
      getApiErrorMessage({
        response: { data: { detail: "Permission denied." } },
      }),
    ).toBe("Permission denied.");
  });
});
