import { clsx, type ClassValue } from 'clsx'

import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}



const BASE_URL = import.meta.env.VITE_BACKEND_URL


export async function customFetch(path: string, options: RequestInit = {}){
  const res = await fetch(`${BASE_URL}/${path}`, {
    ...options,
    credentials: "include"
  })

  if (!res.ok){
    if (res.status === 401){
      window.dispatchEvent( new Event("auth:unauthorized"))
    }
    const message = await res.text().catch(() => res.statusText);
    throw new Error(message || `Request failed: ${res.status}`);
  }

  const contentType = res.headers.get("content-type");
  return contentType?.includes("application/json") ? res.json() : null;
}