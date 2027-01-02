import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Utensils,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import {
  getProducts,
  deleteProduct,
} from "../../services/productService";

import {
  getCategories,
} from "../../services/categoryService";

import { getApiError } from "../../services/api";

import { useCatalog } from "../../context/CatalogContext";

import { money } from "../../utils/pricing";

import LoadingSpinner from "../common/LoadingSpinner";

import ProductForm from "./ProductForm";

function isAvailable(product) {
  const value =
    product.isAvailable ??
    product.is_available ??
    true;

  return (
    value === true ||
    value === 1 ||
    value === "1" ||
    value === "true"
  );
}

export default function AdminProducts() {
  const { refreshCatalog } = useCatalog();

  // Data state

  const [products, setProducts] = useState([]);

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [loaded, setLoaded] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  // Filters

  const [search, setSearch] = useState("");

  const [categoryFilter, setCategoryFilter] =
    useState("all");

  const [availabilityFilter, setAvailabilityFilter] =
    useState("all");

  // Product form

  const [showForm, setShowForm] = useState(false);

  const [editingProduct, setEditingProduct] =
    useState(null);

  const [deletingId, setDeletingId] =
    useState(null);

  const requestId = useRef(0);

  const deleteLock = useRef(false);

  // Load products and categories

  const loadData = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setRefreshing(true);
    setError("");

    try {
      const [
        productsResponse,
        categoriesResponse,
      ] = await Promise.all([
        getProducts(),
        getCategories(),
      ]);

      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        !Array.isArray(productsResponse.products) ||
        !Array.isArray(categoriesResponse.categories)
      ) {
        throw new Error("Invalid products response");
      }

      setProducts(productsResponse.products);

      setCategories(categoriesResponse.categories);

      setLoaded(true);

    } catch (err) {
      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        setProducts([]);
        setCategories([]);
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
    loadData();

    return () => {
      requestId.current += 1;
    };
  }, [loadData]);

  // Category helpers

  function getCategoryId(product) {
    return (
      product.categoryId ??
      product.category_id ??
      product.category?.id ??
      categories.find(
        (category) =>
          category.name === product.category
      )?.id
    );
  }

  function getCategoryName(product) {
    return (
      categories.find(
        (category) =>
          Number(category.id) ===
          Number(getCategoryId(product))
      )?.name ||

      product.categoryName ||

      product.category_name ||

      product.category?.name ||

      (typeof product.category === "string"
        ? product.category
        : "Unknown")
    );
  }

  // Statistics

  const availableCount = products.filter(
    isAvailable
  ).length;

  const unavailableCount =
    products.length - availableCount;

  // Search and filters

  const filteredProducts = products.filter(
    (product) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        getCategoryName(product)
          .toLowerCase()
          .includes(query);

      const matchesCategory =
        categoryFilter === "all" ||
        String(getCategoryId(product)) ===
          categoryFilter;

      const matchesAvailability =
        availabilityFilter === "all" ||
        (
          availabilityFilter === "available" &&
          isAvailable(product)
        ) ||
        (
          availabilityFilter === "unavailable" &&
          !isAvailable(product)
        );

      return (
        matchesSearch &&
        matchesCategory &&
        matchesAvailability
      );
    }
  );

  // Open add form

  function openAddForm() {
    setEditingProduct(null);
    setSuccess("");
    setShowForm(true);
  }

  // Open edit form

  function openEditForm(product) {
    setEditingProduct({
      ...product,
      categoryId: getCategoryId(product),
    });

    setSuccess("");
    setShowForm(true);
  }

  // Close form

  function closeForm() {
    setShowForm(false);
    setEditingProduct(null);
  }

  // Product saved successfully

  async function handleSaved(message) {
    closeForm();

    setSuccess(message);

    await Promise.all([
      loadData(),
      refreshCatalog(),
    ]);
  }

  // Delete product

  async function handleDelete(product) {
    if (deleteLock.current) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    deleteLock.current = true;

    setDeletingId(product.id);

    setError("");
    setSuccess("");

    try {
      const response = await deleteProduct(
        product.id
      );

      if (!response.success) {
        setError(
          response.message ||
          "Unable to delete product."
        );

        return;
      }

      setSuccess(
        "Product deleted successfully."
      );

      await Promise.all([
        loadData(),
        refreshCatalog(),
      ]);

    } catch (err) {
      setError(getApiError(err));

    } finally {
      deleteLock.current = false;
      setDeletingId(null);
    }
  }

  // Initial loading

  if (loading) {
    return (
      <div className="text-center py-5">

        <LoadingSpinner />

        <p className="mt-3">
          Loading products...
        </p>

      </div>
    );
  }

  return (
    <div>

      {/* Header */}

      <div className="admin-section-header">

        <div>

          <h1>Products Management</h1>

          <p>
            Add, edit and manage restaurant products.
          </p>

        </div>

        {!showForm && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddForm}
            disabled={
              !loaded ||
              categories.length === 0 ||
              deletingId !== null
            }
          >
            <Plus size={18} /> Add Product
          </button>
        )}

      </div>

      {/* Notifications */}

      {success && (
        <div
          className="alert alert-success"
          role="status"
        >
          {success}
        </div>
      )}

      {error && (
        <div
          className="alert alert-danger"
          role="alert"
        >
          {error}

          <div className="mt-2">
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={loadData}
              disabled={refreshing}
            >
              Refresh Products
            </button>
          </div>
        </div>
      )}

      {loaded && categories.length === 0 && (
        <div className="alert alert-warning">
          Create a category before adding products.
        </div>
      )}

      {/* Add / Edit Product Form */}

      {showForm ? (

        <ProductForm
          key={editingProduct?.id || "new"}
          product={editingProduct}
          categories={categories}
          onClose={closeForm}
          onSaved={handleSaved}
        />

      ) : (

        <>

          {/* Statistics */}

          <div className="admin-stats">

            <div className="admin-stat-card">

              <div className="dashboard-stat-icon">
                <Utensils size={24} />
              </div>

              <p>Total Products</p>

              <h2>
                {loaded ? products.length : "—"}
              </h2>

            </div>

            <div className="admin-stat-card">

              <div className="dashboard-stat-icon">
                <CheckCircle2 size={24} />
              </div>

              <p>Available</p>

              <h2>
                {loaded ? availableCount : "—"}
              </h2>

            </div>

            <div className="admin-stat-card">

              <div className="dashboard-stat-icon">
                <XCircle size={24} />
              </div>

              <p>Unavailable</p>

              <h2>
                {loaded ? unavailableCount : "—"}
              </h2>

            </div>

          </div>

          {/* Products Table */}

          <div className="dashboard-panel">

            <div className="dashboard-panel-header">

              <h3>All Products</h3>

              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={loadData}
                disabled={refreshing}
              >
                <RefreshCw size={15} />

                {" "}

                {refreshing
                  ? "Updating..."
                  : "Refresh"}
              </button>

            </div>

            {/* Search and filters */}

            <div className="admin-product-filters">

              <input
                type="search"
                className="form-control"
                placeholder="Search products..."
                aria-label="Search products"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

              <select
                className="form-select"
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value)
                }
              >

                <option value="all">
                  All Categories
                </option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={String(category.id)}
                  >
                    {category.name}
                  </option>
                ))}

              </select>

              <select
                className="form-select"
                aria-label="Filter by availability"
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(e.target.value)
                }
              >

                <option value="all">
                  All Products
                </option>

                <option value="available">
                  Available
                </option>

                <option value="unavailable">
                  Unavailable
                </option>

              </select>

            </div>

            {!loaded ? (

              <div className="text-center py-5">
                Products unavailable.
              </div>

            ) : filteredProducts.length === 0 ? (

              <div className="text-center py-5">

                <Utensils
                  size={45}
                  className="text-success mb-3"
                />

                <h5>No products found</h5>

                <button
                  type="button"
                  className="btn btn-outline-primary mt-2"
                  onClick={() => {
                    setSearch("");
                    setCategoryFilter("all");
                    setAvailabilityFilter("all");
                  }}
                >
                  Clear Filters
                </button>

              </div>

            ) : (

              <>

                <p className="text-muted small">

                  Showing {filteredProducts.length} of{" "}
                  {products.length} products

                </p>

                <div className="table-responsive">

                  <table className="table admin-table align-middle">

                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>

                      {filteredProducts.map((product) => (
                        <tr key={product.id}>

                          <td>#{product.id}</td>

                          <td>

                            <div className="admin-product-cell">

                              <img
                                src={
                                  product.image ||
                                  "/images/banners/hero.svg"
                                }
                                alt={product.name}
                                loading="lazy"
                                className="admin-product-image"
                                onError={(e) => {
                                  const fallback =
                                    "/images/banners/hero.svg";

                                  if (
                                    e.currentTarget.getAttribute("src") !==
                                    fallback
                                  ) {
                                    e.currentTarget.src =
                                      fallback;
                                  }
                                }}
                              />

                              <div>

                                <strong>
                                  {product.name}
                                </strong>

                                <small className="d-block text-muted">
                                  {product.slug}
                                </small>

                              </div>

                            </div>

                          </td>

                          <td>
                            {getCategoryName(product)}
                          </td>

                          <td>
                            <strong>
                              {money(product.price)}
                            </strong>
                          </td>

                          <td>

                            <span
                              className={
                                "admin-availability " +
                                (
                                  isAvailable(product)
                                    ? "available"
                                    : "unavailable"
                                )
                              }
                            >

                              {isAvailable(product)
                                ? "Available"
                                : "Unavailable"}

                            </span>

                          </td>

                          <td>

                            <div className="admin-table-actions">

                              <button
                                type="button"
                                className="btn btn-outline-primary btn-sm"
                                onClick={() =>
                                  openEditForm(product)
                                }
                                disabled={deletingId !== null}
                                aria-label={`Edit ${product.name}`}
                                title="Edit Product"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                onClick={() =>
                                  handleDelete(product)
                                }
                                disabled={deletingId !== null}
                                aria-label={`Delete ${product.name}`}
                                title="Delete Product"
                              >
                                {deletingId === product.id
                                  ? "..."
                                  : <Trash2 size={16} />}
                              </button>

                            </div>

                          </td>

                        </tr>
                      ))}

                    </tbody>

                  </table>

                </div>

              </>

            )}

          </div>

        </>

      )}

    </div>
  );
}