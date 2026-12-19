
"use client";

import { authClient } from "@/lib/auth-client";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(
    message: string,
    status: number,
    options?: { code?: string; details?: unknown },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = options?.code;
    this.details = options?.details;
  }
}

export type ApiFetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

type TokenResult = {
  data?: { token?: string | null } | null;
  token?: string | null;
  error?: { message?: string } | null;
};

type TokenCapableClient = {
  token?: () => Promise<TokenResult>;
};

type ApiEnvelope<T> = {
  success?: boolean;
  data?: T;
  message?: string;
  code?: string;
};

async function getJwtToken(): Promise<string | null> {
  const client = authClient as unknown as TokenCapableClient;
  if (typeof client.token !== "function") return null;

  try {
    const result = await client.token.call(authClient);
    return result?.data?.token ?? result?.token ?? null;
  } catch {
    return null;
  }
}

function friendlyHttpMessage(
  status: number,
  serverMessage?: string,
  code?: string,
): string {
  if (status === 0) {
    return "We couldn't reach the server. Check your connection and try again.";
  }
  if (status === 401) {
    return "Your session has expired. Please log in again.";
  }
  if (status === 403) {
    return (
      (serverMessage && serverMessage.length <= 160 ? serverMessage : null) ??
      "You don't have permission to do that."
    );
  }
  if (status === 404) {
    return (
      (serverMessage && serverMessage.length <= 160 ? serverMessage : null) ??
      "We couldn't find what you were looking for."
    );
  }
  if (status === 409) {
    return (
      (serverMessage && serverMessage.length <= 160 ? serverMessage : null) ??
      "That action conflicts with existing data. Please refresh and try again."
    );
  }
  if (status === 422) {
    return (
      (serverMessage && serverMessage.length <= 160 ? serverMessage : null) ??
      "Some of the details you provided aren't valid."
    );
  }
  if (status === 429) {
    return "Too many requests. Please wait a moment and try again.";
  }
  if (status >= 500) {
    return "Something went wrong on our side. Please try again in a moment.";
  }
  if (code === "INVALID_TOKEN" || code === "UNAUTHORIZED") {
    return "Your session has expired. Please log in again.";
  }
  if (serverMessage && serverMessage.length <= 160) {
    return serverMessage;
  }
  return "We couldn't complete that request. Please try again.";
}

function isBodyInit(value: unknown): value is BodyInit {
  return (
    typeof value === "string" ||
    value instanceof FormData ||
    value instanceof Blob ||
    value instanceof URLSearchParams ||
    value instanceof ArrayBuffer ||
    ArrayBuffer.isView(value)
  );
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { body, headers: optionHeaders, ...rest } = options;
  const token = await getJwtToken();
  const headers = new Headers(optionHeaders);

  headers.set("Accept", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let serializedBody: BodyInit | undefined;
  if (body !== undefined && body !== null) {
    if (isBodyInit(body)) {
      serializedBody = body;
    } else {
      headers.set("Content-Type", "application/json");
      serializedBody = JSON.stringify(body);
    }
  }

  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers,
      body: serializedBody,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "We couldn't reach the server. Check your connection and try again.",
      0,
      { code: "NETWORK_ERROR" },
    );
  }

  const text = await response.text();
  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const errorPayload = (payload ?? {}) as {
      message?: string;
      error?: string;
      code?: string;
      errors?: unknown;
    };
    const serverMessage = errorPayload.message ?? errorPayload.error;
    const code = errorPayload.code;

    throw new ApiError(
      friendlyHttpMessage(response.status, serverMessage, code),
      response.status,
      { code, details: errorPayload.errors ?? errorPayload },
    );
  }

  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    const envelope = payload as ApiEnvelope<T>;

    if (envelope.success === false) {
      throw new ApiError(
        envelope.message && envelope.message.length <= 160
          ? envelope.message
          : "We couldn't complete that request. Please try again.",
        response.status,
        { code: envelope.code, details: payload },
      );
    }

    if (
      "success" in envelope ||
      "data" in envelope ||
      "message" in envelope
    ) {
      return envelope.data as T;
    }
  }

  return payload as T;
}

/**
 * Public GET request.
 * Does not send authentication tokens or cookies.
 */
export async function apiGet<T>(path: string): Promise<T> {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  let response: Response;
  let text: string;

  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      credentials: "omit",
      cache: "no-store",
    });

    text = await response.text();
  } catch {
    throw new ApiError(
      "Unable to connect to the server. Please check your internet connection and try again.",
      0,
      { code: "NETWORK_ERROR" },
    );
  }

  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      if (response.ok) {
        throw new ApiError(
          "Invalid server response. Please try again.",
          response.status,
          { code: "INVALID_RESPONSE" },
        );
      }
    }
  }

  if (!response.ok) {
    const errorPayload = (payload ?? {}) as {
      message?: string;
      error?: string;
      code?: string;
      errors?: unknown;
    };

    throw new ApiError(
      friendlyHttpMessage(
        response.status,
        errorPayload.message ?? errorPayload.error,
        errorPayload.code,
      ),
      response.status,
      {
        code: errorPayload.code,
        details: errorPayload.errors ?? errorPayload,
      },
    );
  }

  if (payload === null) {
    throw new ApiError(
      "The server returned an empty response.",
      response.status,
      { code: "EMPTY_RESPONSE" },
    );
  }

  if (
    typeof payload === "object" &&
    !Array.isArray(payload)
  ) {
    const envelope = payload as ApiEnvelope<T>;

    if (envelope.success === false) {
      throw new ApiError(
        envelope.message || "Failed to load data.",
        response.status,
        { code: envelope.code, details: payload },
      );
    }

    if ("success" in envelope || "data" in envelope) {
      return envelope.data as T;
    }
  }

  return payload as T;
}

/**
 * Used by existing read services that support mock fallbacks.
 */
export function isMockableApiError(error: unknown): error is ApiError {
  if (!(error instanceof ApiError)) return false;

  return (
    error.status === 0 ||
    error.status === 404 ||
    error.status === 408 ||
    error.status === 502 ||
    error.status === 503 ||
    error.status === 504
  );
}
