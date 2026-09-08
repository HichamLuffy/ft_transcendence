import { clsx, type ClassValue } from 'clsx'

import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}



const BASE_URL = import.meta.env.VITE_BACKEND_URL || "https://api.localhost:8443"


export async function customFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`/api${path.startsWith("/") ? path : `/${path}`}`, {
    ...options,
    credentials: "include"
    
  })

  // window.dispatchEvent(new Event("auth:unauthorized"))

  if (!res.ok) {
    if (res.status === 401) {
      window.dispatchEvent(new Event("auth:unauthorized"))
    }

    
    
    const json = await res.json()
    console.log("log from custom fetch", json);

    throw new Error(json.message || "Request failed from customFetch")
  }

  const contentType = res.headers.get("content-type");
  return contentType?.includes("application/json") ? res.json() : null;
}

export function formatDateRange(start: string, end: string) {
  const opts: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
  }

  const startDate = new Date(start).toLocaleDateString(undefined, opts)
  const endDate = new Date(end).toLocaleDateString(undefined, opts)

  return `${startDate} - ${endDate}`
}