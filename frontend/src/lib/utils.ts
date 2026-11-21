import { clsx, type ClassValue } from 'clsx'

import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}





export async function customFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`/api${path.startsWith("/") ? path : `/${path}`}`, {
    ...options,
    credentials: "include"
    
  }).catch(() => {throw new Error("request failed")})

  // window.dispatchEvent(new Event("auth:unauthorized"))

  if (!res.ok) {
    
    const json = await res.json().catch(() => null)

    throw new Error(json.message || "Something went wrong, please try again")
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