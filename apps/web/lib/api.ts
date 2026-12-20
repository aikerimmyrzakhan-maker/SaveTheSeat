export const API_URL = "http://localhost:8000";



export async function api(path: string, options: RequestInit = {}) {
  // FormData (files) → let the browser set the Content-Type itself
  const isForm = options.body instanceof FormData;

  const res = await fetch(API_URL + path, {
    ...options,
    credentials: "include",
    headers: isForm
      ? options.headers                                         // files: no JSON header
      : { "Content-Type": "application/json", ...options.headers }, // everything else: JSON like before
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