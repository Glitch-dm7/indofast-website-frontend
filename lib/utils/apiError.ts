import axios from "axios";
import type { ApiErrorResponse } from "../types/index";

function getMessages(value: unknown): string[] {
  if (typeof value === "string" && value.trim()) return [value];
  if (Array.isArray(value)) return value.flatMap(getMessages);
  return [];
}

/** Field errors → non-field errors → detail/message → error message → fallback. */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError<ApiErrorResponse | string>(error)) {
    const data = error.response?.data;

    if (typeof data === "string" && data.trim()) return data;

    if (data && typeof data === "object" && !Array.isArray(data)) {
      const fieldErrors = Object.entries(data)
        .filter(([field]) => !["detail", "message", "non_field_errors"].includes(field))
        .flatMap(([field, value]) => {
          const messages = getMessages(value);
          return messages.length ? [`${field}: ${messages.join(", ")}`] : [];
        });

      if (fieldErrors.length) return fieldErrors.join("\n");

      for (const value of [data.non_field_errors, data.detail, data.message]) {
        const messages = getMessages(value);
        if (messages.length) return messages.join("\n");
      }
    }
  }

  return error instanceof Error && error.message ? error.message : fallback;
}
