import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    google?: any;
  }
}

interface GoogleCredentialResponse {
  credential: string;
}

let gsiInitialized = false;
let currentCallback: ((r: GoogleCredentialResponse) => void) | null = null;

function initGsiOnce(): boolean {
  if (!window.google?.accounts?.id) return false;

  if (!gsiInitialized) {
    window.google.accounts.id.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: (response: GoogleCredentialResponse) =>
        currentCallback?.(response),
      auto_select: false,
      use_fedcm_for_button: true,
    });
    gsiInitialized = true;
    
  }
  return true;
}

export function GoogleAuthButton() {
  const buttonRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { google_login } = useAuth();
  const location = useLocation();
  const from =
    (location.state as { from?: Location })?.from?.pathname || "/home";

  const handleCredentialResponse = async (
    response: GoogleCredentialResponse
  ) => {
    if (!response.credential) return;
    try {
      const new_user = await google_login(response.credential);
      if (new_user) {
        localStorage.setItem("need_onboarding", "true");
      }
      navigate(from, { replace: true });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not authenticate",
        "error"
      );
    }
  };

  const handlerRef = useRef(handleCredentialResponse);
  // eslint-disable-next-line react-hooks/refs
  handlerRef.current = handleCredentialResponse;

  useEffect(() => {
    currentCallback = (r) => handlerRef.current(r);

    const renderButton = () => {
      if (!buttonRef.current || !initGsiOnce()) return false;
      window.google.accounts.id.renderButton(buttonRef.current, {});
      return true;
    };

    let interval: ReturnType<typeof setInterval> | undefined;
    if (!renderButton()) {
      interval = setInterval(() => {
        if (renderButton()) clearInterval(interval);
      }, 100);
    }

    return () => {
      if (interval) clearInterval(interval);
      currentCallback = null;
    };
  }, []);

  return <div ref={buttonRef} style={{ minHeight: "44px" }} />;
}