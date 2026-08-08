import { BrowserRouter, Link, Route, Routes } from "react-router"
import Home from "./pages/Root"
import { AuthProvider } from "./providers/AuthProvider"
import ProtectedRoute from "./components/ProtectedRoute"
import LoginPage from "./pages/LoginPage"
import AuthLayout from "./components/AuthLayout"
import RegisterPage from "./pages/RegisterPage"
import Root from "./pages/Root"


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Root />}  />
          <Route path="/auth" element={<AuthLayout/>}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/test" element={<Home />} />
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthProvider>

  )
}

export default App
