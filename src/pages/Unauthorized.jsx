import React from "react";
import { Link } from "react-router-dom";

import "../styles/auth.css";

export default function Unauthorized() {
  return (
    <section className="auth-page">
      <div className="auth-card text-center">

        <div className="auth-heading">

          <div className="auth-icon">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <rect
                x="4"
                y="11"
                width="16"
                height="10"
                rx="2"
              />

              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </div>

          <h1>403</h1>

          <h2>Access Denied</h2>

          <p className="mt-3">
            You do not have permission to access
            this page.
          </p>

        </div>

        <Link
          to="/"
          className="btn btn-primary w-100"
        >
          Back to Home
        </Link>

      </div>
    </section>
  );
}