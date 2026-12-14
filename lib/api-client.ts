import type { ApiResponse, MediaKind, RefreshPayload } from "@/lib/api-types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";

const ACCESS_KEY = "serambi_access_token";
const REFRESH_KEY = "serambi_refresh_token";

export class ApiError extends Error {
  status: number;
  code: string;
  errors?: Record<string, string[]>;

  constructor(
    status: number,
    code: string,
    message: string,
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

export function getStoredTokens(): {
  accessToken: string | null;
  refreshToken: string | null;
} {
  if (typeof window === "undefined") {
    return { accessToken: null, refreshToken: null };
  }
  return {
    accessToken: window.localStorage.getItem(ACCESS_KEY),
    refreshToken: window.localStorage.getItem(REFRESH_KEY),
  };
}

export function setStoredTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCESS_KEY, accessToken);
  window.localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearStoredTokens(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
}

let inflightRefresh: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (inflightRefresh) return inflightRefresh;

  const { refreshToken } = getStoredTokens();
  if (!refreshToken) return null;

  inflightRefresh = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!res.ok) {
        clearStoredTokens();
        return null;
      }
      const json = (await res.json()) as ApiResponse<RefreshPayload>;
      if (!json.success || !json.data?.access_token) {
        clearStoredTokens();
        return null;
      }
      setStoredTokens(json.data.access_token, json.data.refresh_token);
      return json.data.access_token;
    } catch {
      return null;
    } finally {
      inflightRefresh = null;
    }
  })();

  return inflightRefresh;
}

export type FetchOptions = RequestInit & {
  skipAuth?: boolean;
  _retried?: boolean;
};

export async function apiFetchEnvelope<T>(
  path: string,
  options: FetchOptions = {}
): Promise<ApiResponse<T>> {
  const { skipAuth = false, _retried = false, headers: rawHeaders, ...rest } = options;
  const headers = new Headers(rawHeaders);

  if (!headers.has("Content-Type") && !(rest.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const { accessToken } = getStoredTokens();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
  });

  if (res.status === 401 && !skipAuth && !_retried) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      return apiFetchEnvelope<T>(path, { ...options, _retried: true });
    }
  }

  let parsed: ApiResponse<T> | null = null;
  try {
    parsed = (await res.json()) as ApiResponse<T>;
  } catch {
    // non-JSON fallback
  }

  if (!res.ok || !parsed?.success) {
    throw new ApiError(
      res.status,
      parsed?.code ?? "HTTP_ERROR",
      parsed?.message ?? `Permintaan gagal (${res.status})`,
      parsed?.errors
    );
  }

  return parsed;
}

export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const env = await apiFetchEnvelope<T>(path, options);
  return env.data;
}

export async function uploadBlobToMinIO(
  blob: Blob,
  opts: {
    kind: MediaKind;
    mimeType?: string;
    width?: number;
    height?: number;
  }
): Promise<{ mediaId: string; previewUrl: string }> {
  const mime = opts.mimeType || blob.type || "image/jpeg";
  const presign = await apiFetch<{
    media_id: string;
    upload_url: string;
    method: string;
    headers: Record<string, string>;
  }>("/uploads/presign", {
    method: "POST",
    body: JSON.stringify({
      kind: opts.kind,
      mime_type: mime,
      size_bytes: Math.max(1, blob.size),
      width: opts.width ?? 1080,
      height: opts.height ?? 1350,
    }),
  });

  const putRes = await fetch(presign.upload_url, {
    method: presign.method || "PUT",
    headers: presign.headers ?? { "Content-Type": mime },
    body: blob,
  });
  if (!putRes.ok) {
    throw new ApiError(putRes.status, "UPLOAD_FAILED", "Gagal mengunggah media ke penyimpanan");
  }

  const completed = await apiFetch<{
    media_id: string;
    status: string;
    preview_url: string;
  }>(`/uploads/${presign.media_id}/complete`, {
    method: "POST",
  });

  return {
    mediaId: completed.media_id,
    previewUrl: completed.preview_url,
  };
}

export async function uploadUrlOrFile(
  url: string,
  file: File | undefined,
  kind: MediaKind
): Promise<{ mediaId: string; previewUrl: string }> {
  if (file) {
    return uploadBlobToMinIO(file, {
      kind,
      mimeType: file.type || "image/jpeg",
    });
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new ApiError(res.status, "MEDIA_FETCH_FAILED", "Gagal membaca berkas media lokal");
  }
  const blob = await res.blob();
  return uploadBlobToMinIO(blob, {
    kind,
    mimeType: blob.type || "image/jpeg",
  });
}
