export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "https://alrahman87.softvencealpha.com/api";

export type ApiEnvelope<T> = {
  status: number;
  success: boolean;
  message: string;
  data: T;
};

export type ApiErrorBody = {
  message?: string;
  detail?: string;
  error?: string;
  errors?: Record<string, string[] | string>;
  success?: boolean;
};

export class ApiClientError extends Error {
  status?: number;
  details?: ApiErrorBody;

  constructor(message: string, status?: number, details?: ApiErrorBody) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

export const extractErrorMessage = (
  body: ApiErrorBody | null | undefined,
  fallback = "Something went wrong. Please try again."
): string => {
  if (!body) return fallback;
  if (body.message) return body.message;
  if (body.detail) return body.detail;
  if (body.error) return body.error;

  if (body.errors) {
    const firstError = Object.values(body.errors)[0];
    if (Array.isArray(firstError)) return firstError[0];
    if (typeof firstError === "string") return firstError;
  }

  return fallback;
};

type TokenRefreshHandler = () => Promise<string | null>;
let onTokenExpiredHandler: TokenRefreshHandler | null = null;
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

export const setTokenExpiredHandler = (handler: TokenRefreshHandler) => {
  onTokenExpiredHandler = handler;
};

const handleTokenRefresh = async (): Promise<string | null> => {
  if (!onTokenExpiredHandler) return null;
  if (!isRefreshing) {
    isRefreshing = true;
    refreshPromise = onTokenExpiredHandler().finally(() => {
      isRefreshing = false;
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

export const parseJson = async <T>(response: Response): Promise<T | null> => {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
};

type RequestOptions = {
  accessToken?: string | null;
  params?: Record<string, string | number | undefined>;
  _isRetry?: boolean;
};

const executeFetch = async <T>(
  url: string,
  init: RequestInit,
  options?: RequestOptions,
  retryFn?: (newToken: string) => Promise<T>
): Promise<T> => {
  const response = await fetch(url, init);

  if (response.status === 401 && options?.accessToken && !options._isRetry && retryFn) {
    const newToken = await handleTokenRefresh();
    if (newToken) {
      return await retryFn(newToken);
    }
  }

  const body = await parseJson<T & ApiErrorBody>(response);

  if (!response.ok || (body && typeof body === "object" && "success" in body && body.success === false)) {
    throw new ApiClientError(extractErrorMessage(body), response.status, body ?? undefined);
  }

  if (!body) {
    if (response.ok && init.method === "DELETE") {
      return {} as T;
    }
    throw new ApiClientError("Empty response received.", response.status);
  }

  return body as T;
};

export const apiGet = async <T>(
  path: string,
  options?: RequestOptions
): Promise<T> => {
  let url = `${API_BASE_URL}${path}`;

  if (options?.params) {
    const query = new URLSearchParams();
    Object.entries(options.params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        query.append(key, String(value));
      }
    });
    const queryString = query.toString();
    if (queryString) {
      url += (url.includes("?") ? "&" : "?") + queryString;
    }
  }

  return executeFetch<T>(
    url,
    {
      headers: options?.accessToken
        ? { Authorization: `Bearer ${options.accessToken}` }
        : undefined,
    },
    options,
    (newToken) => apiGet<T>(path, { ...options, accessToken: newToken, _isRetry: true })
  );
};

export const apiPostForm = async <T>(
  path: string,
  formData: FormData,
  options?: RequestOptions
): Promise<T> => {
  return executeFetch<T>(
    `${API_BASE_URL}${path}`,
    {
      method: "POST",
      headers: options?.accessToken
        ? { Authorization: `Bearer ${options.accessToken}` }
        : undefined,
      body: formData,
    },
    options,
    (newToken) => apiPostForm<T>(path, formData, { ...options, accessToken: newToken, _isRetry: true })
  );
};

export const apiPostJson = async <T>(
  path: string,
  data: unknown,
  options?: RequestOptions
): Promise<T> => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options?.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  return executeFetch<T>(
    `${API_BASE_URL}${path}`,
    {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    },
    options,
    (newToken) => apiPostJson<T>(path, data, { ...options, accessToken: newToken, _isRetry: true })
  );
};

export const apiPutForm = async <T>(
  path: string,
  formData: FormData,
  options?: RequestOptions
): Promise<T> => {
  return executeFetch<T>(
    `${API_BASE_URL}${path}`,
    {
      method: "PUT",
      headers: options?.accessToken
        ? { Authorization: `Bearer ${options.accessToken}` }
        : undefined,
      body: formData,
    },
    options,
    (newToken) => apiPutForm<T>(path, formData, { ...options, accessToken: newToken, _isRetry: true })
  );
};

export const apiPutJson = async <T>(
  path: string,
  data: unknown,
  options?: RequestOptions
): Promise<T> => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options?.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  return executeFetch<T>(
    `${API_BASE_URL}${path}`,
    {
      method: "PUT",
      headers,
      body: JSON.stringify(data),
    },
    options,
    (newToken) => apiPutJson<T>(path, data, { ...options, accessToken: newToken, _isRetry: true })
  );
};

export const apiPatchForm = async <T>(
  path: string,
  formData: FormData,
  options?: RequestOptions
): Promise<T> => {
  return executeFetch<T>(
    `${API_BASE_URL}${path}`,
    {
      method: "PATCH",
      headers: options?.accessToken
        ? { Authorization: `Bearer ${options.accessToken}` }
        : undefined,
      body: formData,
    },
    options,
    (newToken) => apiPatchForm<T>(path, formData, { ...options, accessToken: newToken, _isRetry: true })
  );
};

export const apiPatchJson = async <T>(
  path: string,
  data: unknown,
  options?: RequestOptions
): Promise<T> => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options?.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  return executeFetch<T>(
    `${API_BASE_URL}${path}`,
    {
      method: "PATCH",
      headers,
      body: JSON.stringify(data),
    },
    options,
    (newToken) => apiPatchJson<T>(path, data, { ...options, accessToken: newToken, _isRetry: true })
  );
};

export const apiDelete = async <T>(
  path: string,
  options?: RequestOptions
): Promise<T> => {
  return executeFetch<T>(
    `${API_BASE_URL}${path}`,
    {
      method: "DELETE",
      headers: options?.accessToken
        ? { Authorization: `Bearer ${options.accessToken}` }
        : undefined,
    },
    options,
    (newToken) => apiDelete<T>(path, { ...options, accessToken: newToken, _isRetry: true })
  );
};

