import { useAuth } from "@/providers/AuthProvider";
import { useEffect, useState } from "react";


const MOBILE_BREAKPOINT = "(max-width: 1024px)"

export function useMobile() {

    const [isMobile, setIsMobile] = useState<boolean>(
        () => window.matchMedia(MOBILE_BREAKPOINT).matches
    )

    useEffect(() =>
    {
        const query = window.matchMedia(MOBILE_BREAKPOINT)

        const handleChnage = (e: MediaQueryListEvent) => setIsMobile(e.matches)

        query.addEventListener("change", handleChnage)

        return () => query.removeEventListener("change", handleChnage)

    }, [])

    return isMobile
}