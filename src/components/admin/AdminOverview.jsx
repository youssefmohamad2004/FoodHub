import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import { Link } from "react-router-dom";

import {
  Utensils,
  Layers,
  ShoppingBag,
  Wallet,
  Clock,
  Mail,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

import { getProducts } from "../../services/productService";
import { getCategories } from "../../services/categoryService";
import { getOrders } from "../../services/orderService";
import { getMessages } from "../../services/messageService";

import { getApiError } from "../../services/api";
import { money } from "../../utils/pricing";

import LoadingSpinner from "../common/LoadingSpinner";
import { statuses } from "../common/OrderStatus";

export default function AdminOverview({
  setActiveTab,
}) {
  const [data, setData] = useState({
    products: [],
    categories: [],
    orders: [],
    messages: [],
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  // Load all dashboard data

  const loadDashboard = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setRefreshing(true);
    setError("");

    try {
      const [
        productsResponse,
        categoriesResponse,
        ordersResponse,
        messagesResponse,
      ] = await Promise.all([
        getProducts(),
        getCategories(),
        getOrders(),
        getMessages(),
      ]);

      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        !Array.isArray(productsResponse.products) ||
        !Array.isArray(categoriesResponse.categories) ||
        !Array.isArray(ordersResponse.orders) ||
        !Array.isArray(messagesResponse.messages)
      ) {
        throw new Error("Invalid dashboard response");
      }

      setData({
        products: productsResponse.products,
        categories: categoriesResponse.categories,
        orders: ordersResponse.orders,
        messages: messagesResponse.messages,
      });

      setLoaded(true);

    } catch (err) {
      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        setData({
          products: [],
          categories: [],
          orders: [],
          messages: [],
        });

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

  useEffect(() => {
    loadDashboard();

    return () => {
      requestId.current += 1;
    };
  }, [loadDashboard]);

  // Calculate statistics

  const totalProducts = data.products.length;

  const totalCategories = data.categories.length;

  const totalOrders = data.orders.length;

  const totalMessages = data.messages.length;

  const activeOrders = data.orders.filter(
    (order) =>
      Number(order.status) >= 0 &&
      Number(order.status) < 4
  ).length;

  const deliveredOrders = data.orders.filter(
    (order) => Number(order.status) === 4
  );

  const deliveredRevenue = deliveredOrders.reduce(
    (sum, order) =>
      sum + Number(order.pricing.total || 0),
    0
  );

  // Statistics cards

  const stats = [
    {
      title: "Total Products",
      value: totalProducts,
      icon: Utensils,
      tab: "products",
    },
    {
      title: "Categories",
      value: totalCategories,
      icon: Layers,
      tab: "categories",
    },
    {
      title: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      tab: "orders",
    },
    {
      title: "Delivered Revenue",
      value: money(deliveredRevenue),
      icon: Wallet,
      tab: "orders",
    },
    {
      title: "Active Orders",
      value: activeOrders,
      icon: Clock,
      tab: "orders",
    },
    {
      title: "Contact Messages",
      value: totalMessages,
      icon: Mail,
      tab: "messages",
    },
  ];

  // Latest five orders

  const recentOrders = [...data.orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    )
    .slice(0, 5);

  // Count orders by status

  const statusStatistics = statuses.map(
    (label, index) => {
      const count = data.orders.filter(
        (order) => Number(order.status) === index
      ).length;

      return {
        label,
        count,
        percentage:
          totalOrders > 0
            ? (count / totalOrders) * 100
            : 0,
      };
    }
  );

  if (loading) {
    return (
      <div className="text-center py-5">
        <LoadingSpinner />

        <p className="mt-3">
          Loading dashboard...
        </p>
      </div>
    );
  }

  return (
    <div>

      {/* Header */}

      <div className="admin-section-header">

        <div>
          <h1>Dashboard Overview</h1>

          <p>
            Monitor your restaurant's performance.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={loadDashboard}
          disabled={refreshing}
        >
          <RefreshCw size={16} />

          {" "}

          {refreshing ? "Updating..." : "Refresh"}
        </button>

      </div>

      {/* Error Handling */}

      {error && (
        <div className="alert alert-danger" role="alert">

          <p className="mb-2">{error}</p>

          {loaded && (
            <p className="small">
              Showing the last available data.
            </p>
          )}

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={loadDashboard}
            disabled={refreshing}
          >
            Try Again
          </button>

        </div>
      )}

      {/* Statistics Cards */}

      <div className="admin-stats">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <button
              type="button"
              key={stat.title}
              className="admin-stat-card"
              onClick={() => setActiveTab(stat.tab)}
            >

              <div className="dashboard-stat-icon">
                <Icon size={24} />
              </div>

              <p>{stat.title}</p>

              <h2>
                {loaded ? stat.value : "—"}
              </h2>

            </button>
          );
        })}

      </div>

      {/* Order Status Statistics */}

      <div className="dashboard-panel mb-4">

        <h3>Order Status Overview</h3>

        {!loaded ? (
          <p className="text-muted">
            Statistics unavailable.
          </p>
        ) : (

          statusStatistics.map((status) => (
            <div
              className="admin-progress-item"
              key={status.label}
            >

              <div className="d-flex justify-content-between mb-2">

                <span>{status.label}</span>

                <strong>{status.count}</strong>

              </div>

              <div
                className="admin-progress-track"
                role="progressbar"
                aria-label={status.label}
                aria-valuenow={status.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
              >

                <div
                  className="admin-progress-fill"
                  style={{
                    width: `${status.percentage}%`,
                  }}
                />

              </div>

            </div>
          ))

        )}

      </div>

      {/* Recent Orders */}

      <div className="dashboard-panel">

        <div className="dashboard-panel-header">

          <h3>Recent Orders</h3>

          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() => setActiveTab("orders")}
          >
            View All Orders

            {" "}

            <ArrowRight size={15} />
          </button>

        </div>

        {!loaded ? (

          <p className="text-muted">
            Orders unavailable.
          </p>

        ) : recentOrders.length === 0 ? (

          <div className="text-center py-4">

            <ShoppingBag
              size={45}
              className="text-success mb-3"
            />

            <h5>No orders yet</h5>

          </div>

        ) : (

          <div className="table-responsive">

            <table className="table admin-table align-middle">

              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {recentOrders.map((order) => (
                  <tr key={order.id}>

                    <td>
                      <strong>{order.orderNumber}</strong>

                      <small className="d-block text-muted">
                        {new Date(
                          order.createdAt
                        ).toLocaleDateString()}
                      </small>
                    </td>

                    <td>
                      {order.customer.name}
                    </td>

                    <td>
                      {money(order.pricing.total)}
                    </td>

                    <td>
                      <span
                        className={
                          "dashboard-status " +
                          `dashboard-status-${order.status}`
                        }
                      >
                        {statuses[Number(order.status)] ||
                          "Unknown"}
                      </span>
                    </td>

                    <td>
                      <Link
                        to={`/orders/${order.id}`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        View
                      </Link>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}