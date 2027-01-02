import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  ArrowLeft,
  User,
  MapPin,
  Phone,
  Mail,
  ShoppingBag,
  Save,
  RefreshCw,
} from "lucide-react";

import {
  getOrder,
  updateOrderStatus,
} from "../../services/orderService";

import { getApiError } from "../../services/api";

import { money } from "../../utils/pricing";

import LoadingSpinner from "../common/LoadingSpinner";

import { statuses } from "../common/OrderStatus";

export default function AdminOrderDetails({
  orderId,
  onClose,
}) {
  const [order, setOrder] = useState(null);

  const [selectedStatus, setSelectedStatus] =
    useState("");

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const requestId = useRef(0);

  const saveLock = useRef(false);

  // Load order details

  const loadOrder = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setRefreshing(true);
    setError("");

    try {
      const response = await getOrder(orderId);

      if (currentRequest !== requestId.current) {
        return;
      }

      if (!response.success || !response.order) {
        throw new Error("Invalid order response");
      }

      setOrder(response.order);

      setSelectedStatus(
        String(response.order.status)
      );

    } catch (err) {
      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        [401, 403, 404].includes(
          err.response?.status
        )
      ) {
        setOrder(null);
      }

      setError(getApiError(err));

    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();

    return () => {
      requestId.current += 1;
    };
  }, [loadOrder]);

  // Update order status

  async function handleUpdateStatus(e) {
    e.preventDefault();

    if (saveLock.current || !order) return;

    setError("");
    setSuccess("");

    const newStatus = Number(selectedStatus);

    if (
      !Number.isInteger(newStatus) ||
      newStatus < 0 ||
      newStatus >= statuses.length
    ) {
      setError("Invalid order status.");
      return;
    }

    if (newStatus === Number(order.status)) {
      return;
    }

    const confirmed = window.confirm(
      `Change order status to "${statuses[newStatus]}"?`
    );

    if (!confirmed) return;

    saveLock.current = true;
    setSaving(true);

    try {
      const response = await updateOrderStatus(
        orderId,
        newStatus
      );

      if (!response.success) {
        setError(
          response.message ||
          "Unable to update order status."
        );

        return;
      }

      setOrder((previous) => ({
        ...previous,
        status: newStatus,
      }));

      setSuccess(
        "Order status updated successfully."
      );

      await loadOrder();

    } catch (err) {
      setError(getApiError(err));

    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  }

  // Loading state

  if (loading) {
    return (
      <div className="text-center py-5">
        <LoadingSpinner />

        <p className="mt-3">
          Loading order details...
        </p>
      </div>
    );
  }

  return (
    <div>

      {/* Header */}

      <div className="admin-section-header">

        <div>

          <h1>Order Details</h1>

          <p>
            View and manage customer order information.
          </p>

        </div>

        <div className="d-flex flex-wrap gap-2">

          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={loadOrder}
            disabled={refreshing || saving}
          >
            <RefreshCw size={16} />

            {" "}

            {refreshing ? "Updating..." : "Refresh"}
          </button>

          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={saving}
          >
            <ArrowLeft size={17} /> Back to Orders
          </button>

        </div>

      </div>

      {/* Notifications */}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      {!order ? (

        <div className="dashboard-panel text-center py-5">

          <h4>Order unavailable</h4>

          <button
            type="button"
            className="btn btn-primary mt-3"
            onClick={loadOrder}
            disabled={refreshing}
          >
            Try Again
          </button>

        </div>

      ) : (

        <>

          {/* Order Information */}

          <div className="dashboard-panel mb-4">

            <div className="dashboard-panel-header">

              <div>

                <h3>{order.orderNumber}</h3>

                <small className="text-muted">

                  {new Date(
                    order.createdAt
                  ).toLocaleString()}

                </small>

              </div>

              <span
                className={
                  "dashboard-status " +
                  `dashboard-status-${order.status}`
                }
              >
                {statuses[Number(order.status)] ||
                  "Unknown Status"}
              </span>

            </div>

            <div className="admin-order-details-grid">

              {/* Customer Information */}

              <div className="admin-order-info">

                <h5>
                  <User size={19} /> Customer Information
                </h5>

                <div className="account-field">
                  <small>Full Name</small>
                  <strong>{order.customer.name}</strong>
                </div>

                <div className="account-field">
                  <small>
                    <Mail size={13} /> Email
                  </small>

                  <strong>{order.customer.email}</strong>
                </div>

                <div className="account-field">
                  <small>
                    <Phone size={13} /> Phone
                  </small>

                  <strong>{order.customer.phone}</strong>
                </div>

              </div>

              {/* Delivery Information */}

              <div className="admin-order-info">

                <h5>
                  <MapPin size={19} /> Delivery Information
                </h5>

                <div className="account-field">
                  <small>City</small>
                  <strong>{order.customer.city}</strong>
                </div>

                <div className="account-field">
                  <small>Street</small>
                  <strong>{order.customer.street}</strong>
                </div>

                <div className="account-field">
                  <small>Building</small>

                  <strong>
                    {order.customer.building ||
                      "Not specified"}
                  </strong>
                </div>

                <div className="account-field">
                  <small>Delivery Notes</small>

                  <strong>
                    {order.customer.notes ||
                      "No notes"}
                  </strong>
                </div>

              </div>

            </div>

          </div>

          {/* Ordered Products */}

          <div className="dashboard-panel mb-4">

            <h3>
              <ShoppingBag size={21} /> Ordered Products
            </h3>

            <div className="admin-order-items">

              {(order.items || []).map((item, index) => (

                <div
                  className="admin-order-item"
                  key={item.id ?? index}
                >

                  <img
                    src={
                      item.image ||
                      "/images/banners/hero.svg"
                    }
                    alt={item.name}
                    className="admin-order-item-image"
                    onError={(e) => {
                      const fallback =
                        "/images/banners/hero.svg";

                      if (
                        e.currentTarget.getAttribute("src")
                        !== fallback
                      ) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                  />

                  <div className="admin-order-item-info">

                    <h5>{item.name}</h5>

                    <p className="small mb-1">

                      Quantity: {item.quantity}

                    </p>

                    <p className="small mb-1">

                      Base Price: {money(item.price)}

                    </p>

                    {Array.isArray(item.selectedExtras) &&
                      item.selectedExtras.length > 0 && (

                      <div className="admin-order-extras">

                        <strong>Extras:</strong>

                        {item.selectedExtras.map(
                          (extra, extraIndex) => (

                            <div key={extra.id ?? extraIndex}>

                              + {extra.name}

                              {" "}

                              ({money(extra.price)} each)

                            </div>

                          )
                        )}

                      </div>

                    )}

                    {item.instructions && (
                      <p className="small mt-2 mb-0">

                        <strong>Instructions:</strong>

                        {" "}

                        {item.instructions}

                      </p>
                    )}

                  </div>

                  <strong className="admin-order-item-total">

                    {money(item.lineTotal)}

                  </strong>

                </div>

              ))}

            </div>

          </div>

          <div className="admin-order-details-grid">

            {/* Payment Summary */}

            <div className="dashboard-panel">

              <h3>Payment Summary</h3>

              <div className="admin-price-line">
                <span>Subtotal</span>

                <strong>
                  {money(order.pricing.subtotal)}
                </strong>
              </div>

              <div className="admin-price-line">
                <span>Delivery Fee</span>

                <strong>
                  {money(order.pricing.delivery)}
                </strong>
              </div>

              <div className="admin-price-line">
                <span>Discount</span>

                <strong className="text-success">
                  -{money(order.pricing.discount)}
                </strong>
              </div>

              {order.coupon && (
                <div className="admin-price-line">
                  <span>Coupon</span>
                  <strong>{order.coupon}</strong>
                </div>
              )}

              <div className="admin-price-total">

                <strong>Total</strong>

                <strong>
                  {money(order.pricing.total)}
                </strong>

              </div>

              <div className="account-field">

                <small>Payment Method</small>

                <strong>{order.paymentMethod}</strong>

              </div>

            </div>

            {/* Update Status */}

            <div className="dashboard-panel">

              <h3>Update Order Status</h3>

              <p className="text-muted small">

                Changes will be visible to the customer
                on their order tracking page.

              </p>

              <div className="account-field">

                <small>Current Status</small>

                <strong>
                  {statuses[Number(order.status)]}
                </strong>

              </div>

              <form
                onSubmit={handleUpdateStatus}
                className="mt-3"
              >

                <label
                  htmlFor="new-order-status"
                  className="form-label"
                >
                  New Status
                </label>

                <select
                  id="new-order-status"
                  className="form-select"
                  value={selectedStatus}
                  disabled={saving || refreshing}
                  onChange={(e) =>
                    setSelectedStatus(e.target.value)
                  }
                >

                  {statuses.map((status, index) => (

                    <option
                      key={index}
                      value={String(index)}
                    >
                      {status}
                    </option>

                  ))}

                </select>

                <button
                  type="submit"
                  className="btn btn-primary w-100 mt-3"
                  disabled={
                    saving ||
                    refreshing ||
                    Number(selectedStatus) ===
                      Number(order.status)
                  }
                >

                  <Save size={17} />

                  {" "}

                  {saving
                    ? "Updating..."
                    : "Update Status"}

                </button>

              </form>

            </div>

          </div>

        </>

      )}

    </div>
  );
}