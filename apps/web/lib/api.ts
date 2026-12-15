const API_URL = "http://localhost:8000";

export async function api(path: string, options: RequestInit = {}) {
  const res = await fetch(API_URL + path, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const detail = body.detail;
    const message =
      typeof detail === "string" ? detail
      : Array.isArray(detail) ? detail[0]?.msg
      : undefined;
    throw new Error(message ?? "Something went wrong");
  }
  return res.json();
}