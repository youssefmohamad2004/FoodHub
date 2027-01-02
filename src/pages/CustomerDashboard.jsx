import React from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function CustomerDashboard() {
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <section className="container py-5">

      <h1>Customer Dashboard</h1>

      <p>Welcome, {user?.name}!</p>

      <div className="border rounded-4 p-4 my-4">

        <h3>Account Information</h3>

        <p>Name: {user?.name}</p>

        <p>Email: {user?.email}</p>

        <p>Role: {user?.role}</p>

      </div>

      <button
        className="btn btn-danger"
        onClick={handleLogout}
      >
        Logout
      </button>

    </section>
  );
}