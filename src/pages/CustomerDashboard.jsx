import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  ShoppingBag,
  Wallet,
  Clock,
  PackageCheck,
  RefreshCw,
  LogOut,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import { getMyOrders } from "../services/orderService";
import { getApiError } from "../services/api";

import { money } from "../utils/pricing";

import LoadingSpinner from "../components/common/LoadingSpinner";

import {
  statuses,
} from "../components/common/OrderStatus";

import "../styles/dashboard.css";

export default function CustomerDashboard() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  // Orders state
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");

  const [loaded, setLoaded] = useState(false);

  // Filter state
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const requestId = useRef(0);

  // Load customer orders from backend
  const loadOrders = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setRefreshing(true);
    setError("");

    try {
      const response = await getMyOrders();

      if (
        !response.success ||
        !Array.isArray(response.orders)
      ) {
        throw new Error("Invalid orders response");
      }

      if (currentRequest !== requestId.current) {
        return;
      }

      setOrders(response.orders);
      setLoaded(true);

    } catch (err) {
      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        setOrders([]);
        setLoaded(false);
      }

      setError(getApiError(err));

    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  // Load orders when dashboard opens
  useEffect(() => {
    loadOrders();

    return () => {
      requestId.current += 1;
    };
  }, [loadOrders]);

  // Logout
  function handleLogout() {
    logout();

    navigate("/login", {
      replace: true,
    });
  }

  // Calculate statistics
  const totalOrders = orders.length;

  const totalPurchases = orders.reduce(
    (sum, order) =>
      sum + Number(order.pricing.total || 0),
    0
  );

  const activeOrders = orders.filter(
    (order) =>
      Number(order.status) >= 0 &&
      Number(order.status) < 4
  ).length;

  const deliveredOrders = orders.filter(
    (order) => Number(order.status) === 4
  ).length;

  // Dashboard statistics cards
  const stats = [
    {
      title: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
    },
    {
      title: "Total Purchases",
      value: money(totalPurchases),
      icon: Wallet,
    },
    {
      title: "Active Orders",
      value: activeOrders,
      icon: Clock,
    },
    {
      title: "Delivered Orders",
      value: deliveredOrders,
      icon: PackageCheck,
    },
  ];

  // Search and filter orders
  const filteredOrders = orders
    .filter((order) => {
      const matchesSearch = String(
        order.orderNumber
      )
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        String(order.status) === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    );

  // Initial loading
  if (loading) {
    return (
      <div className="container section text-center">

        <LoadingSpinner />

        <p className="mt-3">
          Loading your dashboard...
        </p>

      </div>
    );
  }

  return (
    <section className="container dashboard-page">

      {/* Dashboard Header */}

      <div className="dashboard-header">

        <div>
          <span className="eyebrow">
            MY ACCOUNT
          </span>

          <h1>
            Welcome back, {user?.name}!
          </h1>

          <p>
            Manage your account and track your orders.
          </p>
        </div>

        <div className="dashboard-actions">

          <Link
            to="/menu"
            className="btn btn-primary"
          >
            Browse Menu
          </Link>

          <button
            type="button"
            className="btn btn-outline-danger"
            onClick={handleLogout}
          >
            <LogOut size={16} /> Logout
          </button>

        </div>

      </div>

      {/* API Error */}

      {error && (
        <div
          className="alert alert-danger"
          role="alert"
        >
          <p className="mb-2">
            {error}
          </p>

          {loaded && (
            <p className="small">
              Showing the last available order data.
            </p>
          )}

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={loadOrders}
            disabled={refreshing}
          >
            {refreshing ? "Loading..." : "Try Again"}
          </button>
        </div>
      )}

      {/* Statistics */}

      <div className="dashboard-stats">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className="dashboard-stat-card"
              key={stat.title}
            >

              <div className="dashboard-stat-icon">
                <Icon size={24} />
              </div>

              <p>{stat.title}</p>

              <h2>
                {loaded ? stat.value : "—"}
              </h2>

            </div>
          );
        })}

      </div>

      <div className="dashboard-content">

        {/* Account Information */}

        <aside className="dashboard-panel">

          <h3>Account Information</h3>

          <div className="dashboard-avatar">

            {user?.name
              ?.trim()
              .charAt(0)
              .toUpperCase() || "U"}

          </div>

          <div className="account-field">

            <small>Full Name</small>

            <strong>{user?.name}</strong>

          </div>

          <div className="account-field">

            <small>Email Address</small>

            <strong>{user?.email}</strong>

          </div>

          <div className="account-field">

            <small>Account Role</small>

            <strong className="text-capitalize">
              {user?.role}
            </strong>

          </div>

          <div className="account-field">

            <small>Account Status</small>

            <strong className="text-success">
              Active
            </strong>

          </div>

          <Link
            to="/contact"
            className="btn btn-outline-primary w-100 mt-4"
          >
            Contact Support
          </Link>

        </aside>

        {/* Order History */}

        <div className="dashboard-panel">

          <div className="dashboard-panel-header">

            <h3>My Orders</h3>

            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={loadOrders}
              disabled={refreshing}
            >
              <RefreshCw size={15} />

              {" "}

              {refreshing
                ? "Updating..."
                : "Refresh"}
            </button>

          </div>

          {/* Search and Status Filter */}

          <div className="dashboard-filters">

            <input
              type="search"
              className="form-control"
              placeholder="Search order number..."
              aria-label="Search order number"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            <select
              className="form-select"
              aria-label="Filter orders by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
            >

              <option value="all">
                All Statuses
              </option>

              {statuses.map((status, index) => (
                <option
                  key={index}
                  value={String(index)}
                >
                  {status}
                </option>
              ))}

            </select>

          </div>

          {!loaded ? (

            <div className="text-center py-5">

              <h5>Order history unavailable</h5>

              <p className="text-muted">
                Please try loading your orders again.
              </p>

            </div>

          ) : orders.length === 0 ? (

            /* No Orders */

            <div className="text-center py-5">

              <ShoppingBag
                size={55}
                className="text-success mb-3"
              />

              <h4>No orders yet</h4>

              <p className="text-muted">
                Your order history will appear here
                after placing your first order.
              </p>

              <Link
                to="/menu"
                className="btn btn-primary"
              >
                Explore Menu
              </Link>

            </div>

          ) : filteredOrders.length === 0 ? (

            /* No Search Results */

            <div className="text-center py-5">

              <h5>No matching orders</h5>

              <p className="text-muted">
                Try another search or status.
              </p>

              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
              >
                Clear Filters
              </button>

            </div>

          ) : (

            /* Orders List */

            <>

              <p className="text-muted small">

                Showing {filteredOrders.length} of{" "}
                {orders.length} orders

              </p>

              <div className="dashboard-order-list">

                {filteredOrders.map((order) => {

                  const status = Number(order.status);

                  return (
                    <div
                      className="dashboard-order-card"
                      key={order.id}
                    >

                      <div className="dashboard-order-top">

                        <div>

                          <h5>
                            {order.orderNumber}
                          </h5>

                          <span className="dashboard-order-date">

                            {new Date(
                              order.createdAt
                            ).toLocaleString()}

                          </span>

                        </div>

                        <span
                          className={
                            "dashboard-status " +
                            `dashboard-status-${status}`
                          }
                        >

                          {statuses[status] ||
                            "Unknown Status"}

                        </span>

                      </div>

                      <div className="mt-3 small">

                        <p className="mb-1">

                          <strong>Delivery:</strong>{" "}

                          {order.customer.city},{" "}

                          {order.customer.street}

                        </p>

                        <p className="mb-0">

                          <strong>Payment:</strong>{" "}

                          {order.paymentMethod}

                        </p>

                      </div>

                      <div className="dashboard-order-bottom">

                        <div>

                          <small className="text-muted">

                            Order Total

                          </small>

                          <div className="dashboard-order-total">

                            {money(order.pricing.total)}

                          </div>

                        </div>

                        <Link
                          to={`/orders/${order.id}`}
                          className={
                            status === 4
                              ? "btn btn-outline-primary"
                              : "btn btn-primary"
                          }
                        >

                          {status === 4
                            ? "View Details"
                            : "Track Order"}

                          {" "}

                          <ArrowRight size={16} />

                        </Link>

                      </div>

                    </div>
                  );
                })}

              </div>

            </>

          )}

        </div>

      </div>

    </section>
  );
}