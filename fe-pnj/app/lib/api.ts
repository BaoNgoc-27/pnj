import { getToken } from "./auth";

const BASE_URL = "http://localhost:8080/api";

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = "Đã xảy ra lỗi hệ thống";
    try {
      const errJson = JSON.parse(errorText);
      if (errJson.errors && typeof errJson.errors === "object") {
        const validationMessages = Object.values(errJson.errors).filter(Boolean);
        errorMessage = validationMessages.join(", ") || errJson.message || errorMessage;
      } else {
        errorMessage = errJson.message || errorMessage;
      }
    } catch (_) {
      errorMessage = errorText || errorMessage;
    }
    throw new Error(errorMessage);
  }

  const contentType = response.headers.get("Content-Type");
  if (contentType && contentType.includes("application/pdf")) {
    return response.blob();
  }

  return response.json();
}
