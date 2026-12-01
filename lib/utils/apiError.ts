import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";
import type { ApiErrorBody } from "@/lib/types/api";

export type FriendlyErrorKind =
  | "network"
  | "timeout"
  | "validation"
  | "notFound"
  | "conflict"
  | "server"
  | "unknown";

export interface FriendlyError {
  kind: FriendlyErrorKind;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

const DEFAULT_MESSAGE = "Something went wrong. Please try again.";

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return typeof value === "object" && value !== null && "statusCode" in value;
}

function notFoundMessage(body: unknown): string {
  if (isApiErrorBody(body)) {
    if (body.code === "SERVICE_NOT_FOUND") return "This service is no longer available.";
    if (body.code === "PROVIDER_NOT_FOUND") return "This provider is no longer available.";
  }
  return "We couldn't find what you were looking for.";
}

export function toFriendlyError(error: FetchBaseQueryError | SerializedError | undefined): FriendlyError {
  if (!error) {
    return { kind: "unknown", message: DEFAULT_MESSAGE };
  }

  if ("name" in error && error.name === "AbortError") {
    return {
      kind: "timeout",
      message: "That took longer than expected. We couldn't confirm the result in time.",
    };
  }

  if (!("status" in error)) {
    return { kind: "unknown", message: DEFAULT_MESSAGE };
  }

  const { status, data } = error;

  if (status === "FETCH_ERROR") {
    return {
      kind: "network",
      message: "We couldn't reach the server. Check your connection and try again.",
    };
  }
  if (status === "TIMEOUT_ERROR") {
    return {
      kind: "timeout",
      message: "That took longer than expected. Please try again.",
    };
  }
  if (status === "PARSING_ERROR") {
    return {
      kind: "unknown",
      message: "We received an unexpected response from the server. Please try again shortly.",
    };
  }
  if (status === "CUSTOM_ERROR") {
    return { kind: "unknown", message: DEFAULT_MESSAGE };
  }

  if (typeof status === "number") {
    if (status === 404) {
      return { kind: "notFound", message: notFoundMessage(data) };
    }
    if (status === 409) {
      return {
        kind: "conflict",
        message: "That time slot may no longer be available. Please choose another time.",
      };
    }
    if (status === 400 && isApiErrorBody(data)) {
      return {
        kind: "validation",
        message:
          data.message?.trim() ||
          "Please check the highlighted fields and try again.",
        fieldErrors: data.errors,
      };
    }
    if (status >= 500) {
      return {
        kind: "server",
        message: "Our server is having trouble right now. Please try again in a moment.",
      };
    }
  }

  return { kind: "unknown", message: DEFAULT_MESSAGE };
}

export function isUncertainOutcome(kind: FriendlyErrorKind): boolean {
  return kind === "network" || kind === "timeout" || kind === "server" || kind === "unknown";
}
