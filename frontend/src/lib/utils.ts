import { clsx, type ClassValue } from 'clsx'

import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}



const BASE_URL = import.meta.env.VITE_BACKEND_URL || "https://api.localhost:8443"


export async function customFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    ...options,
    credentials: "include"
  })

  if (!res.ok) {
    if (res.status === 401) {
      window.dispatchEvent(new Event("auth:unauthorized"))
    }

    const raw = await res.text().catch(() => res.statusText)

    let errorMessage = raw || `Request failed: ${res.status}`
    try {
      const parsed = JSON.parse(raw)
      errorMessage = parsed.message || parsed.errors || errorMessage
    } catch {

    }

    throw new Error(errorMessage)
  }

  const contentType = res.headers.get("content-type");
  return contentType?.includes("application/json") ? res.json() : null;
}