import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  ShoppingBag,
  Clock,
  PackageCheck,
  Wallet,
  RefreshCw,
  Eye,
} from "lucide-react";

import { getOrders } from "../../services/orderService";

import { getApiError } from "../../services/api";

import { money } from "../../utils/pricing";

import LoadingSpinner from "../common/LoadingSpinner";

import { statuses } from "../common/OrderStatus";

import AdminOrderDetails from "./AdminOrderDetails";

export default function AdminOrders() {
  // Orders data

  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [loaded, setLoaded] = useState(false);

  const [error, setError] = useState("");

  // Filters

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  // Selected order

  const [selectedOrderId, setSelectedOrderId] =
    useState(null);

  const requestId = useRef(0);

  // Load all customer orders

  const loadOrders = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setRefreshing(true);
    setError("");

    try {
      const response = await getOrders();

      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        !response.success ||
        !Array.isArray(response.orders)
      ) {
        throw new Error("Invalid orders response");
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

  useEffect(() => {
    loadOrders();

    return () => {
      requestId.current += 1;
    };
  }, [loadOrders]);

  // Close order details

  function closeDetails() {
    setSelectedOrderId(null);
    loadOrders();
  }

  // Statistics

  const totalOrders = orders.length;

  const activeOrders = orders.filter(
    (order) =>
      Number(order.status) >= 0 &&
      Number(order.status) < 4
  ).length;

  const deliveredOrders = orders.filter(
    (order) => Number(order.status) === 4
  );

  const deliveredRevenue = deliveredOrders.reduce(
    (sum, order) =>
      sum + Number(order.pricing.total || 0),
    0
  );

  const stats = [
    {
      title: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
    },
    {
      title: "Active Orders",
      value: activeOrders,
      icon: Clock,
    },
    {
      title: "Delivered Orders",
      value: deliveredOrders.length,
      icon: PackageCheck,
    },
    {
      title: "Delivered Revenue",
      value: money(deliveredRevenue),
      icon: Wallet,
    },
  ];

  // Search and filter

  const filteredOrders = orders
    .filter((order) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        order.orderNumber,
        order.customer?.name,
        order.customer?.email,
        order.customer?.phone,
        order.customer?.city,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query)
      );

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

  // Display selected order details

  if (selectedOrderId !== null) {
    return (
      <AdminOrderDetails
        key={selectedOrderId}
        orderId={selectedOrderId}
        onClose={closeDetails}
      />
    );
  }

  // Loading

  if (loading) {
    return (
      <div className="text-center py-5">

        <LoadingSpinner />

        <p className="mt-3">
          Loading orders...
        </p>

      </div>
    );
  }

  return (
    <div>

      {/* Header */}

      <div className="admin-section-header">

        <div>

          <h1>Orders Management</h1>

          <p>
            Manage and track all customer orders.
          </p>

        </div>

        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={loadOrders}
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
              Showing the last available order data.
            </p>
          )}

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={loadOrders}
            disabled={refreshing}
          >
            Try Again
          </button>

        </div>
      )}

      {/* Statistics */}

      <div className="admin-stats admin-order-stats">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className="admin-stat-card"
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

      {/* Orders Table */}

      <div className="dashboard-panel">

        <div className="dashboard-panel-header">

          <h3>All Orders</h3>

          <small className="text-muted">

            {loaded
              ? `${orders.length} total orders`
              : "Orders unavailable"}

          </small>

        </div>

        {/* Search and Filters */}

        <div className="dashboard-filters">

          <input
            type="search"
            className="form-control"
            placeholder="Search order, customer or phone..."
            aria-label="Search orders"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <select
            className="form-select"
            aria-label="Filter order status"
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

            <h5>Orders unavailable</h5>

            <p className="text-muted">
              Please try loading the orders again.
            </p>

          </div>

        ) : filteredOrders.length === 0 ? (

          <div className="text-center py-5">

            <ShoppingBag
              size={50}
              className="text-success mb-3"
            />

            <h5>No orders found</h5>

            <p className="text-muted">
              No orders match your current filters.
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

          <>

            <p className="text-muted small">

              Showing {filteredOrders.length} of{" "}
              {orders.length} orders

            </p>

            <div className="table-responsive">

              <table className="table admin-table align-middle">

                <thead>

                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>City</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>

                </thead>

                <tbody>

                  {filteredOrders.map((order) => (

                    <tr key={order.id}>

                      {/* Order Number */}

                      <td>

                        <strong>
                          {order.orderNumber}
                        </strong>

                        <small className="d-block text-muted">

                          {new Date(
                            order.createdAt
                          ).toLocaleDateString()}

                        </small>

                      </td>

                      {/* Customer */}

                      <td>

                        <strong>
                          {order.customer.name}
                        </strong>

                        <small className="d-block text-muted">

                          {order.customer.phone}

                        </small>

                      </td>

                      {/* City */}

                      <td>
                        {order.customer.city}
                      </td>

                      {/* Total */}

                      <td>

                        <strong>
                          {money(order.pricing.total)}
                        </strong>

                      </td>

                      {/* Status */}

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

                      {/* Actions */}

                      <td>

                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() =>
                            setSelectedOrderId(order.id)
                          }
                        >

                          <Eye size={16} /> View

                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </>

        )}

      </div>

    </div>
  );
}