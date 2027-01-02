import React, { useState } from "react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import AdminSidebar from "../components/admin/AdminSidebar";

import AdminOverview from "../components/admin/AdminOverview";

import AdminProducts from "../components/admin/AdminProducts";

import AdminCategories from "../components/admin/AdminCategories";

import AdminOrders from "../components/admin/AdminOrders";

import AdminMessages from "../components/admin/AdminMessages";

import "../styles/dashboard.css";
import "../styles/admin.css";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const [activeTab, setActiveTab] =
    useState("overview");

  // Logout

  function handleLogout() {
    logout();

    navigate("/login", {
      replace: true,
    });
  }

  // Display selected admin module

  function renderContent() {
    switch (activeTab) {

      case "overview":
        return (
          <AdminOverview
            setActiveTab={setActiveTab}
          />
        );

      case "products":
        return <AdminProducts />;

      case "categories":
        return <AdminCategories />;

      case "orders":
        return <AdminOrders />;

      case "messages":
        return <AdminMessages />;

      default:
        return (
          <AdminOverview
            setActiveTab={setActiveTab}
          />
        );
    }
  }

  return (
    <section className="admin-layout">

      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        user={user}
      />

      <div className="admin-content">

        <div className="admin-welcome">

          <span className="eyebrow">
            ADMINISTRATION
          </span>

          <p>
            Welcome back, {user?.name}!
          </p>

        </div>

        {renderContent()}

      </div>

    </section>
  );
}