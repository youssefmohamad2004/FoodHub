import React, { useMemo, useState } from "react";

import { useSearchParams } from "react-router-dom";

import PageHeader from "../components/common/PageHeader";
import LoadingSpinner from "../components/common/LoadingSpinner";

import FoodCard from "../components/food/FoodCard";
import CategoryFilter from "../components/food/CategoryFilter";
import SearchBar from "../components/food/SearchBar";
import PriceFilter from "../components/food/PriceFilter";
import SortDropdown from "../components/food/SortDropdown";

import { useCatalog } from "../context/CatalogContext";

export default function Menu() {
  const [params, setParams] = useSearchParams();

  const {
    foods,
    loading,
    error,
    refreshCatalog,
  } = useCatalog();

  const category = params.get("category") || "All";

  const [search, setSearch] = useState("");
  const [priceLimit, setPriceLimit] = useState(null);
  const [sort, setSort] = useState("default");

  // Maximum price from database
  const maxPrice = Math.max(
    25,
    ...foods.map((food) =>
      Math.ceil(food.price)
    )
  );

  const price = priceLimit ?? maxPrice;

  // Change selected category
  function setCategory(value) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);

      if (value === "All") {
        next.delete("category");
      } else {
        next.set("category", value);
      }

      return next;
    });
  }

  // Filter and sort products
  const results = useMemo(() => {
    const filteredFoods = foods.filter(
      (food) =>
        food.isAvailable &&
        (
          category === "All" ||
          food.category === category
        ) &&
        food.name
          .toLowerCase()
          .includes(search.trim().toLowerCase()) &&
        food.price <= price
    );

    if (sort === "low") {
      filteredFoods.sort(
        (a, b) => a.price - b.price
      );
    }

    if (sort === "high") {
      filteredFoods.sort(
        (a, b) => b.price - a.price
      );
    }

    if (sort === "popular") {
      filteredFoods.sort(
        (a, b) =>
          Number(b.isPopular) -
          Number(a.isPopular)
      );
    }

    if (sort === "rating") {
      filteredFoods.sort(
        (a, b) => b.rating - a.rating
      );
    }

    return filteredFoods;

  }, [foods, category, search, price, sort]);

  // Reset filters
  function resetFilters() {
    setCategory("All");
    setSearch("");
    setPriceLimit(null);
    setSort("default");
  }

  // Loading state
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <LoadingSpinner />

        <p className="mt-3">
          Loading our menu...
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
          className="btn btn-primary"
          onClick={refreshCatalog}
        >
          Try Again
        </button>
      </section>
    );
  }

  return (
    <>
      <PageHeader
        title="Our Menu"
        subtitle="Explore delicious meals and find your next favorite dish."
      />

      <section className="container section pt-0">

        <CategoryFilter
          value={category}
          onChange={setCategory}
        />

        <div className="filter-row">

          <SearchBar
            value={search}
            onChange={setSearch}
          />

          <PriceFilter
            value={price}
            onChange={setPriceLimit}
            max={maxPrice}
          />

          <SortDropdown
            value={sort}
            onChange={setSort}
          />

        </div>

        <p className="result-count">
          Showing {results.length}{" "}
          {results.length === 1 ? "dish" : "dishes"}
        </p>

        {search.trim() !== "" && (
          <button
            type="button"
            className="btn btn-outline-primary btn-sm mb-3"
            onClick={() => setSearch("")}
          >
            Clear Search
          </button>
        )}

        {results.length > 0 ? (
          <div className="food-grid">

            {results.map((food) => (
              <FoodCard
                key={food.id}
                food={food}
              />
            ))}

          </div>
        ) : (
          <div className="empty-state">

            <h3>No matching dishes found</h3>

            <p>
              We couldn't find any meals matching
              your search. Try another keyword,
              category, or price range.
            </p>

            <button
              type="button"
              className="btn btn-primary"
              onClick={resetFilters}
            >
              Reset Filters
            </button>

          </div>
        )}

      </section>
    </>
  );
}