
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(
    handler: UnauthorizedHandler | null
) {
    onUnauthorized = handler;
}

export async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
    token?: string | null
): Promise<T> {
    const headers = new Headers(options.headers);

    headers.set("Content-Type", "application/json");

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
    });

    if (response.status === 401 && path !== "/api/auth/login") {
        onUnauthorized?.();
        throw new Error("Session expired. Please sign in again.");
    }

    if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(
            errBody.message || `Request failed (${response.status})`
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}
