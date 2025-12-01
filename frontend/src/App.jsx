import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { useState, useEffect } from "react";

import Chat from "./pages/Chat";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import { getAuthToken } from "./utils/auth";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* -----------------------------------------
     LOAD SAVED THEME FROM LOCAL STORAGE
  ----------------------------------------- */
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  /* -------------------------------
     CHECK AUTH TOKEN ON START
  ------------------------------- */
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      const userData = localStorage.getItem("user");
      if (userData) {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      }
    }
    setLoading(false);
  }, []);

  /* -------------------------------
     LOGIN / LOGOUT HANDLERS
  ------------------------------- */
  const handleLogin = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setIsAuthenticated(false);
  };

  /* -------------------------------
     LOADING SCREEN
  ------------------------------- */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <div className="text-xl text-gray-800 dark:text-gray-200">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      {/* -----------------------------------------------------------
          GLOBAL DARK MODE BUTTON — AVAILABLE EVERYWHERE
      ------------------------------------------------------------ */}
      <div className="fixed top-4 right-4 z-50">
        <button
          onClick={() => {
            document.documentElement.classList.toggle("dark");
            localStorage.setItem(
              "theme",
              document.documentElement.classList.contains("dark")
                ? "dark"
                : "light"
            );
          }}
          className="
            px-2 py-2 rounded-lg shadow 
            bg-gray-200 dark:bg-gray-700 
            text-gray-900 dark:text-gray-100 
            transition-colors duration-300
          "
        >
          Toggle Theme
        </button>
      </div>

      {/* -----------------------------------------------------------
          MAIN ROUTES
      ------------------------------------------------------------ */}
      <Routes>
        <Route path="/" element={<Chat />} />

        <Route
          path="/admin/login"
          element={
            isAuthenticated && user?.role === "admin" ? (
              <Navigate to="/admin/dashboard" />
            ) : (
              <AdminLogin onLogin={handleLogin} />
            )
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            isAuthenticated && user?.role === "admin" ? (
              <AdminDashboard user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/admin/login" />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
