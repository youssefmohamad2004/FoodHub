import React, { useState } from "react";
import {
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

 const {
  login,
  loading,
  isAuthenticated,
  user,
} = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function getDestination(role) {
  const from = location.state?.from?.pathname;

  if (role === "admin") {
    return "/admin";
  }

  if (
    role === "customer" &&
    ["/dashboard", "/checkout"].includes(from)
  ) {
    return from;
  }

  return "/dashboard";
}

  // Update form values
  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setServerError("");
  }

  // Validate form
  function validateForm() {
    const newErrors = {};

    if (!form.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!form.password) {
      newErrors.password = "Password is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  // Submit login request
  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting) return;

    setServerError("");

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const result = await login({
        email: form.email.trim(),
        password: form.password,
      });

      if (!result.success) {
        setServerError(result.message);
        return;
      }

      navigate(
  getDestination(result.user.role),
  { replace: true }
);

    } catch (error) {
      setServerError(
        "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Wait for authentication check
  if (loading) {
    return (
      <div className="container py-5 text-center">
        Checking authentication...
      </div>
    );
  }

  // Redirect authenticated users
  if (isAuthenticated) {
  return (
    <Navigate
      to={getDestination(user?.role)}
      replace
    />
  );
}

  return (
    <section className="auth-page">
      <div className="auth-card">

        <div className="auth-heading">
          <div className="auth-icon">
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />

              <path
                d="M4 21v-2a8 8 0 0 1 16 0v2"
              />
            </svg>
          </div>

          <h1>Welcome back!</h1>

          <p>Sign in to your FoodHub account.</p>
        </div>

        {serverError && (
          <div className="auth-error" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {/* Email */}
          <div className="auth-field">
            <label htmlFor="email">
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              disabled={submitting}
              aria-invalid={Boolean(errors.email)}
              className={
                errors.email ? "auth-input-invalid" : ""
              }
            />

            {errors.email && (
              <span className="auth-field-error">
                {errors.email}
              </span>
            )}
          </div>

          {/* Password */}
          <div className="auth-field">
            <label htmlFor="password">
              Password
            </label>

            <div className="auth-password-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                disabled={submitting}
                aria-invalid={Boolean(errors.password)}
                className={
                  errors.password ? "auth-input-invalid" : ""
                }
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <span className="auth-field-error">
                {errors.password}
              </span>
            )}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="auth-submit"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>

        </form>

        <div className="auth-divider" />

        <p className="auth-switch">
          Don't have an account?{" "}

          <Link to="/signup">
            Create an account
          </Link>
        </p>

        <Link to="/" className="auth-back">
          ← Back to Home
        </Link>

      </div>
    </section>
  );
}