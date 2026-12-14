 // The ONE function every page uses to talk to the backend.
// Centralizing it means cookies, JSON, and error handling are done the same way everywhere.

// A failed API call. `status` lets callers react differently (401 = logged out, 403 = not allowed, 400 = show message).
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// Every backend response is wrapped like this (see docs/api-contract.md §3).
type Envelope<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type ApiOptions = {
  method?: HttpMethod;
  body?: unknown;
};

/**
 * Calls the backend through our same-origin proxy (/api -> Express) and returns `data`.
 * Throws ApiError on network failure, non-2xx status, or `success: false`.
 *
 * Example: const cart = await api<Cart>("/cart");
 */
export async function api<T>(path: string, { method = "GET", body }: ApiOptions = {}): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`/api${path}`, {
      method,
      // Same-origin thanks to the proxy, so the browser attaches the httpOnly auth cookie automatically.
      credentials: "same-origin",
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      // Orders/cart change constantly; never serve a stale cached copy.
      cache: "no-store",
    });
  } catch {
    // fetch only throws when the request never completed (server down, offline).
    throw new ApiError(0, "Cannot reach the server. Please try again.");
  }

  // Some failures (e.g. proxy error page) are not JSON, so parse defensively.
  let json: Envelope<T> | null = null;
  try {
    json = (await res.json()) as Envelope<T>;
  } catch {
    json = null;
  }

  if (!res.ok || !json?.success) {
    throw new ApiError(res.status, json?.message ?? `Request failed (${res.status})`);
  }

  // `data` is absent on a few endpoints (logout, delete address); callers of those use api<void>.
  return json.data as T;
}
