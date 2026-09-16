import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

function ProtectedDashboard() {
  const navigate = useNavigate();

  if (!localStorage.getItem("nutrireceita_token")) {
    return <Navigate to="/login" replace />;
  }

  function logout() {
    localStorage.removeItem("nutrireceita_token");
    navigate("/", { replace: true });
  }

  return <DashboardPage onLogout={logout} />;
}

function AppRoutes() {
  const navigate = useNavigate();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <HomePage
            onLogin={() => navigate("/login")}
            onRegister={() => navigate("/register")}
          />
        }
      />
      <Route
        path="/login"
        element={
          <LoginPage
            onBack={() => navigate("/")}
            onSwitch={() => navigate("/register")}
            onSuccess={() => navigate("/dashboard", { replace: true })}
          />
        }
      />
      <Route
        path="/register"
        element={
          <RegisterPage
            onBack={() => navigate("/")}
            onSwitch={() => navigate("/login")}
            onRegistered={(email) =>
              navigate(
                `/login?registered=1&email=${encodeURIComponent(email)}`,
                { replace: true },
              )
            }
          />
        }
      />
      <Route path="/dashboard" element={<ProtectedDashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
