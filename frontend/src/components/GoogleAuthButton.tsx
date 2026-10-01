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

export function GoogleAuthButton() {
  const buttonRef = useRef<HTMLDivElement>(null);
  const isInitialized = useRef(false);
  const {showToast} = useToast()
  const navigate = useNavigate()
  const {google_login} = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: Location })?.from?.pathname || "/home"

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleCredentialResponse = async (response: GoogleCredentialResponse) => {
    if (!response.credential) return;
    try{
      const new_user = await google_login(response.credential)

      if (new_user){
        localStorage.setItem("need_onboarding", "true")
      }

      navigate(from, {replace: true})
    }
    catch(err){
      showToast(err instanceof Error ? err.message : "Could not authenticate", "error")
    }
  };

  useEffect(() => {
    if (isInitialized.current) return;

    const renderButton = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) return false;

      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
         auto_select: false,
          use_fedcm_for_button: false,
      });


      window.google.accounts.id.renderButton(buttonRef.current, {
        // theme: "outline",
        // size: "large",
        // type: "standard",
        // shape: "rectangular",
        // text: "signin_with"
      });

      isInitialized.current = true;
      return true;
    };

    if (renderButton()) return;

    const interval = setInterval(() => {
      if (renderButton()) {
        clearInterval(interval);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [handleCredentialResponse]);

  return <div ref={buttonRef} style={{ minHeight: "44px" }} />;
}