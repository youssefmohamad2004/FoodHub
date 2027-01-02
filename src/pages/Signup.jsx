import React, { useState } from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import "../styles/auth.css";

export default function Signup() {
  const navigate = useNavigate();

  const {
  signup,
  loading,
  isAuthenticated,
  user,
} = useAuth();

  // Form data
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Form states
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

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
      ...(name === "password"
        ? { confirmPassword: "" }
        : {}),
    }));

    setServerError("");
  }

  // Validate form
  function validateForm() {
    const newErrors = {};

    // Name validation
    if (!form.name.trim()) {
      newErrors.name = "Full name is required.";
    } else if (form.name.trim().length < 2) {
      newErrors.name =
        "Name must contain at least 2 characters.";
    } else if (form.name.trim().length > 100) {
      newErrors.name = "Name is too long.";
    }

    // Email validation
    if (!form.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email.trim()
      )
    ) {
      newErrors.email =
        "Enter a valid email address.";
    } else if (form.email.trim().length > 150) {
      newErrors.email = "Email is too long.";
    }

    // Password validation
    if (!form.password) {
      newErrors.password = "Password is required.";
    } else if (form.password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters.";
    } else if (
      new TextEncoder().encode(form.password).length > 72
    ) {
      newErrors.password =
        "Password is too long.";
    }

    // Confirm password validation
    if (!form.confirmPassword) {
      newErrors.confirmPassword =
        "Please confirm your password.";
    } else if (
      form.password !== form.confirmPassword
    ) {
      newErrors.confirmPassword =
        "Passwords do not match.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  // Submit signup request
  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting) return;

    setServerError("");

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const result = await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      // Account created but automatic login failed
      if (result.accountCreated && !result.success) {
        navigate("/login", { replace: true });
        return;
      }

      // Signup failed
      if (!result.success) {
        setServerError(result.message);
        return;
      }

      // Signup and login successful
      navigate("/dashboard", { replace: true });

    } catch (error) {
      setServerError(
        "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Wait for session verification
  if (loading) {
    return (
      <div className="container py-5 text-center">
        Checking authentication...
      </div>
    );
  }

  // Redirect logged-in users
 if (isAuthenticated) {
  return (
    <Navigate
      to={user?.role === "admin" ? "/admin" : "/dashboard"}
      replace
    />
  );
}

  return (
    <section className="auth-page">
      <div className="auth-card">

        {/* Page heading */}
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
              <circle cx="9" cy="7" r="4" />

              <path d="M2 21v-2a7 7 0 0 1 14 0v2" />

              <path d="M19 8v6M16 11h6" />
            </svg>
          </div>

          <h1>Create an account</h1>

          <p>
            Join FoodHub and enjoy delicious food.
          </p>

        </div>

        {/* Server errors */}
        {serverError && (
          <div className="auth-error" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {/* Full name */}
          <div className="auth-field">

            <label htmlFor="name">
              Full name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              maxLength={100}
              disabled={submitting}
              aria-invalid={Boolean(errors.name)}
              className={
                errors.name ? "auth-input-invalid" : ""
              }
            />

            {errors.name && (
              <span className="auth-field-error">
                {errors.name}
              </span>
            )}

          </div>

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
              maxLength={150}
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
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                disabled={submitting}
                aria-invalid={Boolean(errors.password)}
                className={
                  errors.password
                    ? "auth-input-invalid"
                    : ""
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

            {errors.password ? (
              <span className="auth-field-error">
                {errors.password}
              </span>
            ) : (
              <small className="auth-hint">
                Must contain at least 8 characters.
              </small>
            )}

          </div>

          {/* Confirm password */}
          <div className="auth-field">

            <label htmlFor="confirmPassword">
              Confirm password
            </label>

            <div className="auth-password-wrapper">

              <input
                id="confirmPassword"
                name="confirmPassword"
                type={
                  showConfirmPassword ? "text" : "password"
                }
                placeholder="Confirm your password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                disabled={submitting}
                aria-invalid={
                  Boolean(errors.confirmPassword)
                }
                className={
                  errors.confirmPassword
                    ? "auth-input-invalid"
                    : ""
                }
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() =>
                  setShowConfirmPassword(
                    (previous) => !previous
                  )
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide confirmation password"
                    : "Show confirmation password"
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>

            </div>

            {errors.confirmPassword && (
              <span className="auth-field-error">
                {errors.confirmPassword}
              </span>
            )}

          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="auth-submit"
            disabled={submitting}
          >
            {submitting
              ? "Creating account..."
              : "Create Account"}
          </button>

        </form>

        <div className="auth-divider" />

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login">Sign In</Link>
        </p>

        <Link to="/" className="auth-back">
          ← Back to Home
        </Link>

      </div>
    </section>
  );
}