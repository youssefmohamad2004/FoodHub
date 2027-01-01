import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import * as authService from "../services/authService";
import { getApiError } from "../services/api";

// Create authentication context
const AuthContext = createContext(null);

// Custom hook
export function useAuth() {
  return useContext(AuthContext);
}

// Authentication provider
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Restore user session after refresh
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = localStorage.getItem(
        "foodhub_token"
      );

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await authService.getMe();

        if (active) {
          setUser(response.user);
        }
      } catch (err) {
        if (!active) return;

        // Remove invalid or expired token
        if (err.response?.status === 401) {
          localStorage.removeItem("foodhub_token");
        }

        setUser(null);
        setError(getApiError(err));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // Login
  async function login(data) {
    setError("");

    try {
      const response = await authService.login(data);

      // Save JWT token
      localStorage.setItem(
        "foodhub_token",
        response.token
      );

      // Save current user
      setUser(response.user);

      return {
        success: true,
        user: response.user,
      };
    } catch (err) {
      const message = getApiError(err);

      setError(message);

      return {
        success: false,
        message,
      };
    }
  }

  // Create account and login
  async function signup(data) {
    setError("");

    try {
      await authService.signup(data);

      // Automatically login after signup
      const result = await login({
        email: data.email,
        password: data.password,
      });

      return {
        ...result,
        accountCreated: true,
      };
    } catch (err) {
      const message = getApiError(err);

      setError(message);

      return {
        success: false,
        message,
      };
    }
  }

  // Logout
  function logout() {
    localStorage.removeItem("foodhub_token");

    setUser(null);
    setError("");
  }

  // Clear authentication errors
  function clearError() {
    setError("");
  }

  // Authentication status
  const isAuthenticated = Boolean(user);

  // User permissions
  const isAdmin = user?.role === "admin";

  const isCustomer = user?.role === "customer";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isAuthenticated,
        isAdmin,
        isCustomer,
        login,
        signup,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}