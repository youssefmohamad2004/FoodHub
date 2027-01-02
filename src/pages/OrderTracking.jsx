import React, {
  useState,
  useEffect,
  useRef,
} from "react";

import { Link, useParams } from "react-router-dom";

import { RefreshCw } from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import EmptyState from "../components/common/EmptyState";
import LoadingSpinner from "../components/common/LoadingSpinner";

import OrderStatus, {
  statuses,
} from "../components/common/OrderStatus";

import { getOrder } from "../services/orderService";
import { getApiError } from "../services/api";

import { useAuth } from "../context/AuthContext";
import { money } from "../utils/pricing";

import "../styles/order-tracking.css";

export default function OrderTracking() {
  const { orderId } = useParams();

  return (
    <TrackingDetails
      key={orderId}
      orderId={orderId}
    />
  );
}

function TrackingDetails({ orderId }) {
  const { isAdmin } = useAuth();

  const [order, setOrder] = useState(null);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");

  const [lastUpdated, setLastUpdated] =
    useState(null);

  const refreshRef = useRef(null);

  const dashboardPath = isAdmin
    ? "/admin"
    : "/dashboard";

  // Fetch order and refresh every 15 seconds
  useEffect(() => {
    let active = true;
    let requestRunning = false;

    async function loadOrder() {
      if (!active || requestRunning) {
        return;
      }

      requestRunning = true;
      setRefreshing(true);

      try {
        const response = await getOrder(orderId);

        if (!response.success || !response.order) {
          throw new Error("Invalid order response");
        }

        if (active) {
          setOrder(response.order);
          setError("");
          setLastUpdated(new Date());
        }

      } catch (err) {
        if (active) {
          const status = err.response?.status;

          // Remove order if access is no longer allowed
          if ([401, 403, 404].includes(status)) {
            setOrder(null);
          }

          setError(
            status === 403 || status === 404
              ? "Order not found or access denied."
              : getApiError(err)
          );
        }

      } finally {
        requestRunning = false;

        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    refreshRef.current = loadOrder;

    // First request
    loadOrder();

    // Automatic refresh
    const interval = setInterval(
      loadOrder,
      15000
    );

    // Cleanup when leaving the page
    return () => {
      active = false;
      clearInterval(interval);
      refreshRef.current = null;
    };

  }, [orderId]);

  function refreshOrder() {
    refreshRef.current?.();
  }

  // Loading state
  if (loading) {
    return (
      <div className="container section text-center">
        <LoadingSpinner />

        <p className="mt-3">
          Loading your order...
        </p>
      </div>
    );
  }

  // Order not found or request failed
  if (!order) {
    return (
      <>
        <PageHeader
          title="Order Tracking"
          subtitle="Check the details of your order."
        />

        <section className="container section pt-0">

          <EmptyState
            title="Unable to load order"
            description={
              error || "This order is not available."
            }
            link={dashboardPath}
            label="Back to Dashboard"
          />

          <div className="text-center mt-3">
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={refreshOrder}
              disabled={refreshing}
            >
              {refreshing
                ? "Loading..."
                : "Try Again"}
            </button>
          </div>

        </section>
      </>
    );
  }

  const totalItems = order.items.reduce(
    (total, item) =>
      total + Number(item.quantity),
    0
  );

  const currentStatus = Number(order.status);

  return (
    <>
      <PageHeader
        title="Order Tracking"
        subtitle="View your order information and current status."
      />

      <section className="container section pt-0">

        <div className="order-card">

          {/* Order information */}

          <div className="order-top">

            <div>
              <span className="eyebrow">
                ORDER NUMBER
              </span>

              <h3>{order.orderNumber}</h3>

              <p>
                Placed{" "}
                {new Date(
                  order.createdAt
                ).toLocaleString()}
              </p>
            </div>

            <span className="status-badge">
              {statuses[currentStatus] ||
                "Unknown Status"}
            </span>

          </div>

          {/* Order status timeline */}

          <OrderStatus status={currentStatus} />

          {/* Automatic refresh information */}

          <div className="tracking-live">

            <span className="tracking-live-dot" />

            <span>
              {error
                ? "Connection interrupted"
                : "Automatic updates every 15 seconds"}
            </span>

            {lastUpdated && (
              <small className="text-muted">
                Last updated:{" "}
                {lastUpdated.toLocaleTimeString()}
              </small>
            )}

            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={refreshOrder}
              disabled={refreshing}
            >
              <RefreshCw size={15} />

              {" "}

              {refreshing
                ? "Updating..."
                : "Refresh"}
            </button>

          </div>

          {error && (
            <div
              className="alert alert-warning"
              role="alert"
            >
              {error}. Displaying the last available
              order information.
            </div>
          )}

          {currentStatus === 4 && (
            <div className="alert alert-success">
              Your order has been delivered.
              Thank you for choosing FoodHub!
            </div>
          )}

          <div className="order-details">

            {/* Customer information */}

            <div>

              <h4>Delivery Details</h4>

              <p>
                <strong>Name:</strong>{" "}
                {order.customer.name}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {order.customer.email}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {order.customer.phone}
              </p>

              <p>
                <strong>City:</strong>{" "}
                {order.customer.city}
              </p>

              <p>
                <strong>Street:</strong>{" "}
                {order.customer.street}
              </p>

              {order.customer.building && (
                <p>
                  <strong>Building:</strong>{" "}
                  {order.customer.building}
                </p>
              )}

              {order.customer.notes && (
                <p>
                  <strong>Delivery Notes:</strong>{" "}
                  {order.customer.notes}
                </p>
              )}

              <hr />

              <p>
                <strong>Payment Method:</strong>{" "}
                {order.paymentMethod}
              </p>

            </div>

            {/* Ordered products */}

            <div>

              <h4>
                Order Items ({totalItems})
              </h4>

              {order.items.map((item) => (
                <div
                  className="tracking-item"
                  key={item.id}
                >

                  <img
                    src={
                      item.image ||
                      "/images/banners/hero.svg"
                    }
                    alt={item.name}
                    loading="lazy"
                    onError={(e) => {
                      const fallback =
                        "/images/banners/hero.svg";

                      if (
                        e.currentTarget.src !==
                        new URL(
                          fallback,
                          window.location.origin
                        ).href
                      ) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                  />

                  <div className="tracking-item-info">

                    <strong>
                      {item.name}
                    </strong>

                    <small>
                      Quantity: {item.quantity}
                    </small>

                    {item.selectedExtras?.length > 0 && (
                      <small>
                        Extras:{" "}
                        {item.selectedExtras
                          .map((extra) => extra.name)
                          .join(", ")}
                      </small>
                    )}

                    {item.instructions && (
                      <small>
                        Note: {item.instructions}
                      </small>
                    )}

                  </div>

                  <span className="tracking-item-price">
                    {money(item.lineTotal)}
                  </span>

                </div>
              ))}

              {/* Final server prices */}

              <div className="mt-4">

                <div className="summary-line">
                  <span>Subtotal</span>

                  <strong>
                    {money(order.pricing.subtotal)}
                  </strong>
                </div>

                <div className="summary-line">
                  <span>Delivery</span>

                  <strong>
                    {Number(order.pricing.delivery)
                      ? money(order.pricing.delivery)
                      : "Free"}
                  </strong>
                </div>

                <div className="summary-line">
                  <span>Discount</span>

                  <strong>
                    -{money(order.pricing.discount)}
                  </strong>
                </div>

                {order.coupon && (
                  <p className="text-success small">
                    Promo code: {order.coupon}
                  </p>
                )}

                <hr />

                <div className="summary-line total">
                  <span>Total</span>

                  <strong>
                    {money(order.pricing.total)}
                  </strong>
                </div>

              </div>

            </div>

          </div>

          {/* Navigation buttons */}

          <div className="d-flex flex-wrap gap-3 mt-4">

            <Link
              to={dashboardPath}
              className="btn btn-primary"
            >
              Back to Dashboard
            </Link>

            <Link
              to="/menu"
              className="btn btn-outline-primary"
            >
              Continue Shopping
            </Link>

          </div>

        </div>

      </section>
    </>
  );
}