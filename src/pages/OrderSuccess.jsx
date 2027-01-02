import React from "react";

import {
  Link,
  useLocation,
  Navigate,
} from "react-router-dom";

import { CheckCircle2 } from "lucide-react";

import { money } from "../utils/pricing";

export default function OrderSuccess() {
  const location = useLocation();

  const order = location.state?.order;

  // Prevent opening page without order data
  if (!order) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  return (
    <section className="container section">

      <div
        className="form-card text-center mx-auto"
        style={{ maxWidth: "600px" }}
      >

        <CheckCircle2
          size={75}
          color="#2e7d5b"
          className="mb-4"
        />

        <h1>Order Placed Successfully!</h1>

        <p className="text-muted">
          Thank you for ordering from FoodHub.
          Your order has been received.
        </p>

        <div className="border rounded-3 p-4 my-4">

          <p className="text-muted mb-1">
            Order Number
          </p>

          <h4>{order.orderNumber}</h4>

          <hr />

          <div className="summary-line">
            <span>Subtotal</span>

            <strong>
              {money(order.pricing.subtotal)}
            </strong>
          </div>

          <div className="summary-line">
            <span>Delivery</span>

            <strong>
              {order.pricing.delivery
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

          <hr />

          <div className="summary-line total">
            <span>Total</span>

            <strong>
              {money(order.pricing.total)}
            </strong>
          </div>

          <hr />

          <p className="mb-1">
            Payment: {order.paymentMethod}
          </p>

          <p className="mb-0 text-success">
            Status: Order Received
          </p>

        </div>

        <div className="d-grid gap-3">

  <Link
    to={`/orders/${order.id}`}
    className="btn btn-primary"
  >
    Track My Order
  </Link>

  <Link
    to="/dashboard"
    className="btn btn-outline-primary"
  >
    My Account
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
  );
}