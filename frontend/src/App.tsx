import { BrowserRouter, Link, Route, Routes } from "react-router"
import Home from "./pages/Home"
import { AuthProvider } from "./providers/AuthProvider"
import ProtectedRoute from "./components/ProtectedRoute"
import LoginPage from "./pages/LoginPage"
import AuthLayout from "./components/AuthLayout"
import RegisterPage from "./pages/RegisterPage"
import Root from "./pages/Root"
import { ToastProvider } from "./providers/ToastProvider"
import AppLayout from "./components/AppLayout"


function App() {
  return (
    <AuthProvider>
      <ToastProvider>
         <BrowserRouter>
        <Routes>
          <Route path="/" element={<Root />}  />
          <Route path="/auth" element={<AuthLayout/>}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
                <Route path="/home" element={<Home />} />
            </Route>
            
          </Route>

        </Routes>
      </BrowserRouter>
      </ToastProvider>
     
    </AuthProvider>

  )
}

export default App
