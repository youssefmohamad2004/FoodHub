import React, { useState, useRef } from "react";

import { Link, useNavigate } from "react-router-dom";

import PageHeader from "../components/common/PageHeader";
import EmptyState from "../components/common/EmptyState";
import OrderSummary from "../components/cart/OrderSummary";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

import { createOrder } from "../services/orderService";
import { getApiError } from "../services/api";

import {
  validEmail,
  validPhone,
} from "../utils/validators";

export default function Checkout() {
  const navigate = useNavigate();

  const { user } = useAuth();

  const { items, coupon, clear } = useCart();

  // Initialize customer information
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    city: "",
    street: "",
    building: "",
    notes: "",
    terms: false,
  });

  const [error, setError] = useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const submitLock = useRef(false);

  // Update form fields
  function change(e) {
    const {
      name,
      type,
      checked,
      value,
    } = e.target;

    setForm((previous) => ({
      ...previous,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setError("");
  }

  // Validate customer information
  function validateForm() {
    if (items.length === 0) {
      return "Your cart is empty.";
    }

    if (
      form.name.trim().length < 2 ||
      form.name.trim().length > 100
    ) {
      return "Enter a valid full name.";
    }

    if (
      !validEmail(form.email.trim()) ||
      form.email.length > 150
    ) {
      return "Enter a valid email address.";
    }

    if (!validPhone(form.phone)) {
      return "Enter a valid phone number (7–15 digits).";
    }

    if (form.city.trim().length < 2) {
      return "Enter your city.";
    }

    if (form.street.trim().length < 2) {
      return "Enter your street address.";
    }

    if (
      coupon &&
      coupon.trim().toUpperCase() !== "FOOD10"
    ) {
      return "Please remove the invalid promo code.";
    }

    if (!form.terms) {
      return "Please confirm that you understand how ordering works.";
    }

    return "";
  }

  // Submit order to backend
  async function submit(e) {
    e.preventDefault();

    if (submitLock.current) {
      return;
    }

    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    submitLock.current = true;
    setSubmitting(true);

    // Prepare backend request
    const orderData = {
      customer: {
        name: form.name.trim(),

        email: form.email.trim(),

        phone: form.phone.replace(/\D/g, ""),

        city: form.city.trim(),

        street: form.street.trim(),

        building: form.building.trim(),

        notes: form.notes.trim(),
      },

      items: items.map((item) => ({
        productId: Number(item.productId),

        quantity: Number(item.quantity),

        extraIds: (item.selectedExtras || [])
          .map((extra) => String(extra.id)),

        instructions: item.instructions || "",
      })),

      coupon: coupon.trim().toUpperCase(),
    };

    try {
      // Send order to backend
      const response = await createOrder(orderData);

      if (!response.success || !response.order?.id) {
        throw new Error("Invalid order response");
      }

      // Save server response before clearing cart
      const createdOrder = response.order;

      // Clear cart only after successful order
      clear();

      // Redirect to confirmation page
      navigate("/order-success", {
        replace: true,

        state: {
          order: createdOrder,
        },
      });

    } catch (err) {
      if (!err.response) {
        setError(
          "We could not confirm your order. Please check whether it was saved before submitting again."
        );
      } else {
        setError(getApiError(err));
      }

    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  // Empty cart
  if (!items.length) {
    return (
      <>
        <PageHeader title="Checkout" />

        <div className="container section">
          <EmptyState
            title="Your cart is empty"
            description="Add some delicious meals before checkout."
          />

          <div className="text-center mt-3">
            <Link
              to="/menu"
              className="btn btn-primary"
            >
              Explore Menu
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Checkout"
        subtitle="Almost there! Complete your delivery details."
      />

      <section className="container section pt-0 checkout-grid">

        {/* Delivery form */}
        <form
          onSubmit={submit}
          className="form-card"
        >
          <h3>Delivery Information</h3>

          <p className="text-muted">
            Please fill in the required fields marked with *.
          </p>

          {error && (
            <div
              role="alert"
              className="alert alert-danger"
            >
              {error}
            </div>
          )}

          <fieldset disabled={submitting}>

            <div className="form-grid">

              {/* Full name */}
              <label>
                Full Name *

                <input
                  className="form-control"
                  required
                  name="name"
                  maxLength={100}
                  value={form.name}
                  onChange={change}
                  placeholder="Enter your full name"
                  autoComplete="name"
                />
              </label>

              {/* Email */}
              <label>
                Email *

                <input
                  className="form-control"
                  required
                  type="email"
                  name="email"
                  maxLength={150}
                  value={form.email}
                  onChange={change}
                  placeholder="Enter your email"
                  autoComplete="email"
                />
              </label>

              {/* Phone */}
              <label>
                Phone Number *

                <input
                  className="form-control"
                  required
                  type="tel"
                  name="phone"
                  maxLength={20}
                  value={form.phone}
                  onChange={change}
                  placeholder="Enter your phone number"
                  autoComplete="tel"
                />
              </label>

              {/* City */}
              <label>
                City *

                <input
                  className="form-control"
                  required
                  name="city"
                  maxLength={100}
                  value={form.city}
                  onChange={change}
                  placeholder="Enter your city"
                  autoComplete="address-level2"
                />
              </label>

              {/* Street */}
              <label>
                Street Address *

                <input
                  className="form-control"
                  required
                  name="street"
                  maxLength={255}
                  value={form.street}
                  onChange={change}
                  placeholder="Enter your street"
                  autoComplete="address-line1"
                />
              </label>

              {/* Building */}
              <label>
                Building / Floor

                <input
                  className="form-control"
                  name="building"
                  maxLength={150}
                  value={form.building}
                  onChange={change}
                  placeholder="Building and floor"
                  autoComplete="address-line2"
                />
              </label>

            </div>

            {/* Delivery notes */}
            <label className="d-block mt-3">
              Delivery Notes

              <textarea
                className="form-control"
                name="notes"
                rows={3}
                maxLength={500}
                value={form.notes}
                onChange={change}
                placeholder="Additional delivery instructions"
              />
            </label>

            <small className="text-muted">
              {form.notes.length}/500 characters
            </small>

            <hr className="my-4" />

            {/* Payment method */}
            <h4>Payment Method</h4>

            <div className="border rounded-3 p-3 my-3">

              <label className="d-flex align-items-center gap-2">

                <input
                  type="radio"
                  name="paymentMethod"
                  checked
                  readOnly
                />

                <strong>Cash on Delivery</strong>

              </label>

              <p className="text-muted mb-0 mt-2">
                Pay in cash when your order arrives.
              </p>

            </div>

            {/* Terms confirmation */}
            <label className="d-flex align-items-start gap-2 my-4">

              <input
                type="checkbox"
                name="terms"
                checked={form.terms}
                onChange={change}
              />

              <span>
                I confirm that my delivery information
                is correct and I agree to pay when
                my order arrives.
              </span>

            </label>

            {/* Submit order */}
            <button
              type="submit"
              className="btn btn-primary btn-lg w-100"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  />

                  Placing Order...
                </>
              ) : (
                "Place Order"
              )}
            </button>

          </fieldset>

        </form>

        {/* Order summary */}
        <aside>

          <OrderSummary editable={false} />

          <p className="text-muted small mt-3">
            Prices shown are estimates. The final total
            is calculated securely by our server.
          </p>

          {!submitting && (
            <Link
              to="/cart"
              className="back-link mt-3"
            >
              ← Back to Cart
            </Link>
          )}

        </aside>

      </section>
    </>
  );
}