import React, { useState } from "react";

import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import { Star, Clock } from "lucide-react";

import { useCatalog } from "../context/CatalogContext";
import { useCart } from "../context/CartContext";

import { money } from "../utils/pricing";

import FoodCard from "../components/food/FoodCard";
import QuantitySelector from "../components/common/QuantitySelector";
import EmptyState from "../components/common/EmptyState";
import LoadingSpinner from "../components/common/LoadingSpinner";

export default function FoodDetails() {
  const { id } = useParams();

  // Get products from backend
  const {
    foods,
    loading,
    error,
    refreshCatalog,
  } = useCatalog();

  // Loading state
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <LoadingSpinner />

        <p className="mt-3">
          Loading product...
        </p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="container section text-center">
        <div className="alert alert-danger">
          {error}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={refreshCatalog}
        >
          Try Again
        </button>
      </section>
    );
  }

  // Find available product by ID
  const food = foods.find(
    (item) =>
      item.id === Number(id) &&
      item.isAvailable
  );

  // Product not found
  if (!food) {
    return (
      <section className="container section">
        <EmptyState
          title="Product not found"
          description="This product is not available."
        />

        <div className="text-center mt-3">
          <Link
            to="/menu"
            className="btn btn-primary"
          >
            Back to Menu
          </Link>
        </div>
      </section>
    );
  }

  return (
    <Details
      key={id}
      food={food}
      foods={foods}
    />
  );
}

function Details({ food, foods }) {
  const [qty, setQty] = useState(1);
  const [extras, setExtras] = useState([]);
  const [note, setNote] = useState("");

  const { add } = useCart();

  const navigate = useNavigate();

  // Find selected extras
  const selected = food.extras.filter(
    (extra) => extras.includes(extra.id)
  );

  // Calculate unit price including extras
  const unit =
    food.price +
    selected.reduce(
      (total, extra) => total + extra.price,
      0
    );

  // Calculate total price
  const totalPrice = unit * qty;

  // Find related available products
  const relatedFoods = foods
    .filter(
      (item) =>
        item.isAvailable &&
        item.category === food.category &&
        item.id !== food.id
    )
    .slice(0, 3);

  // Add product to shopping cart
  function handleAddToCart() {
    add(food, qty, selected, note);

    navigate("/cart");
  }

  return (
    <section className="container section">

      {/* Back to menu */}
      <Link
        to="/menu"
        className="back-link"
      >
        ← Back to Menu
      </Link>

      <div className="detail-grid">

        {/* Product image */}
        <img
          className="detail-image"
          src={food.image}
          alt={food.name}
          loading="lazy"
          onError={(e) => {
            const fallback =
              food.fallbackImage ||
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

        {/* Product information */}
        <div>
          <span className="eyebrow">
            {food.category}
          </span>

          <h1>{food.name}</h1>

          {/* Rating and preparation time */}
          <div className="detail-rating">
            <Star
              size={17}
              fill="currentColor"
            />

            {" "}
            {food.rating} ({food.reviewCount} reviews)
            {" · "}

            <Clock size={17} />

            {" "}
            {food.prepTime} min
          </div>

          {/* Product price */}
          <h2 className="price">
            {money(food.price)}
          </h2>

          {/* Description */}
          <p>{food.description}</p>

          {/* Ingredients */}
          <h5>Ingredients</h5>

          <p>
            {food.ingredients.length > 0
              ? food.ingredients.join(" · ")
              : "No ingredients listed."}
          </p>

          {/* Product extras */}
          {food.extras.length > 0 && (
            <>
              <h5>Make it yours</h5>

              <p className="text-muted">
                Choose your favorite extras. Extra prices
                apply to each item.
              </p>

              {food.extras.map((extra) => (
                <label
                  className="extra-option"
                  key={extra.id}
                >
                  <input
                    type="checkbox"
                    checked={extras.includes(extra.id)}
                    onChange={(event) =>
                      setExtras((currentExtras) =>
                        event.target.checked
                          ? [
                              ...currentExtras,
                              extra.id,
                            ]
                          : currentExtras.filter(
                              (id) => id !== extra.id
                            )
                      )
                    }
                  />

                  {extra.name}{" "}

                  <strong>
                    +{money(extra.price)}
                  </strong>
                </label>
              ))}
            </>
          )}

          {/* Special instructions */}
          <label
            className="form-label mt-3"
            htmlFor="special-notes"
          >
            Special instructions (optional)
          </label>

          <textarea
            id="special-notes"
            maxLength={250}
            className="form-control"
            rows={2}
            value={note}
            onChange={(event) =>
              setNote(event.target.value)
            }
            placeholder="Any special requests for your meal?"
          />

          <small className="text-muted">
            {note.length}/250 characters
          </small>

          {/* Quantity and Add to Cart */}
          <div className="detail-actions">
            <QuantitySelector
              value={qty}
              onChange={setQty}
            />

            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={handleAddToCart}
            >
              Add to Cart · {money(totalPrice)}
            </button>
          </div>
        </div>
      </div>

      {/* Related products */}
      <div className="section-title mt-5">
        <h2>You may also like</h2>
      </div>

      {relatedFoods.length > 0 ? (
        <div className="food-grid">
          {relatedFoods.map((item) => (
            <FoodCard
              key={item.id}
              food={item}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>
            No similar dishes are available right now.
            Explore our full menu for more options.
          </p>

          <Link
            to="/menu"
            className="btn btn-outline-primary"
          >
            View Full Menu
          </Link>
        </div>
      )}
    </section>
  );
}