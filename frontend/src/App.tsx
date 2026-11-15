import { BrowserRouter, Route, Routes } from "react-router";
import Home from "./pages/Home";
import { AuthProvider } from "./providers/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import AuthLayout from "./components/AuthLayout";
import RegisterPage from "./pages/RegisterPage";
import Root from "./pages/Root";
import { ToastProvider } from "./providers/ToastProvider";
import AppLayout from "./components/AppLayout";
import ProfilePage from "./pages/ProfilePage";
import OnboardingPage from "./pages/OnboardingPage";
import PasswordPage from "./pages/PasswordPage";
import NotFound from "./pages/NotFound";
import TripPage from "./pages/TripPage";
import Friends from "./pages/Friends";

import MessagesPage from "./pages/MessagesPage";
import SearchPage from "./pages/search";
import PlacePage from "./pages/Placepage";
import LegalsLayout from "./components/LegalsLayout";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TermsPage from "./pages/TermsPage";
import OTPPage from "./pages/OTPPage";
import Bucketlist from "./pages/bucketlist"
import Notification from "./pages/Notification";
import WebSocketProvider from "./providers/WebSocketProvider";
import { BucketlistProvider } from "./providers/BucketlistProvider";
import CalendarPage from "./pages/CalendarPage";
import ChatNotifProvider from "./providers/ChatNotifiProvider";


function App() {
  return (
    <AuthProvider>
      <ToastProvider>

        <BucketlistProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Root />} />

              <Route path="/legals" element={<LegalsLayout />}>
                <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="terms-of-usage" element={<TermsPage />} />
              </Route>
              <Route path="/auth" element={<AuthLayout />}>
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                <Route path="new-password" element={<PasswordPage />} />
                <Route path="otp" element={<OTPPage />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route path="/onboarding" element={<OnboardingPage />} />
                <Route element={
                  <WebSocketProvider>
                    <ChatNotifProvider>
                      <AppLayout />
                    </ChatNotifProvider>
                  </WebSocketProvider>
                }>
                  <Route path="/home" element={<Home />} />
                  <Route path="/profile/:id" element={<ProfilePage />} />
                  <Route path="/trips/:id" element={<TripPage />} />
                  <Route path="/calendar" element={<CalendarPage />} />
                  <Route path="/notifications" element={<Notification />} />
                  <Route path="/bucket_list" element={< Bucketlist />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/places/id/:id" element={<PlacePage />} />
                  <Route path="/messages" element={<MessagesPage />} />
                  <Route path="/messages/:id" element={<MessagesPage />} />
                  <Route path="/friends" element={<Friends />} />
                  <Route path="/search" element={<SearchPage />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </BucketlistProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
