import React, { useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  Utensils,
  Layers,
  ShoppingBag,
  Mail,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminOverview from "../components/admin/AdminOverview";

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
        return (
          <ModulePlaceholder
            title="Products Management"
            icon={Utensils}
            description="Manage restaurant products."
          />
        );

      case "categories":
        return (
          <ModulePlaceholder
            title="Categories Management"
            icon={Layers}
            description="Manage product categories."
          />
        );

      case "orders":
        return (
          <ModulePlaceholder
            title="Orders Management"
            icon={ShoppingBag}
            description="Manage customer orders."
          />
        );

      case "messages":
        return (
          <ModulePlaceholder
            title="Messages Management"
            icon={Mail}
            description="Manage customer messages."
          />
        );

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

// Temporary module placeholder

function ModulePlaceholder({
  title,
  icon: Icon,
  description,
}) {
  return (
    <div>

      <div className="admin-section-header">

        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>

      </div>

      <div className="dashboard-panel text-center py-5">

        <Icon
          size={55}
          className="text-success mb-3"
        />

        <h4>{title}</h4>

        <p className="text-muted">
          This module will be implemented in the next steps.
        </p>

      </div>

    </div>
  );
}