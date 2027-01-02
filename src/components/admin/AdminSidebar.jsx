import React from "react";

import { Link } from "react-router-dom";

import {
  LayoutDashboard,
  Utensils,
  Layers,
  ShoppingBag,
  Mail,
  Globe,
  LogOut,
} from "lucide-react";

const menuItems = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "products",
    label: "Products",
    icon: Utensils,
  },
  {
    id: "categories",
    label: "Categories",
    icon: Layers,
  },
  {
    id: "orders",
    label: "Orders",
    icon: ShoppingBag,
  },
  {
    id: "messages",
    label: "Messages",
    icon: Mail,
  },
];

export default function AdminSidebar({
  activeTab,
  setActiveTab,
  onLogout,
  user,
}) {
  return (
    <aside className="admin-sidebar">

      {/* Brand */}

      <div className="admin-brand">
        <h3>FoodHub</h3>
        <small>ADMIN PANEL</small>
      </div>

      {/* Admin Account */}

      <div className="admin-profile">

        <div className="admin-avatar">
          {user?.name?.charAt(0).toUpperCase() || "A"}
        </div>

        <div>
          <strong>{user?.name}</strong>
          <small>Administrator</small>
        </div>

      </div>

      {/* Navigation */}

      <nav className="admin-navigation">

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={activeTab === item.id}
              className={
                "admin-nav-item " +
                (activeTab === item.id ? "active" : "")
              }
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={19} />

              <span>{item.label}</span>
            </button>
          );
        })}

      </nav>

      <div className="admin-sidebar-footer">

        <Link
          to="/"
          className="admin-nav-item"
        >
          <Globe size={19} />
          <span>View Website</span>
        </Link>

        <button
          type="button"
          className="admin-nav-item admin-logout"
          onClick={onLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>

      </div>

    </aside>
  );
}