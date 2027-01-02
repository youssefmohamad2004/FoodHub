import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  Layers,
  Utensils,
  FolderOpen,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Save,
  X,
} from "lucide-react";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/categoryService";

import {
  getProducts,
} from "../../services/productService";

import { getApiError } from "../../services/api";

import { useCatalog } from "../../context/CatalogContext";

import LoadingSpinner from "../common/LoadingSpinner";

export default function AdminCategories() {
  const { refreshCatalog } = useCatalog();

  // Database data

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  // Loading and notifications

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Search

  const [search, setSearch] = useState("");

  // Category form

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState(null);

  const [name, setName] = useState("");
  const [formError, setFormError] = useState("");

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const requestId = useRef(0);
  const actionLock = useRef(false);

  // Load categories and products

  const loadData = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setRefreshing(true);
    setError("");

    try {
      const [
        categoriesResponse,
        productsResponse,
      ] = await Promise.all([
        getCategories(),
        getProducts(),
      ]);

      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        !Array.isArray(categoriesResponse.categories) ||
        !Array.isArray(productsResponse.products)
      ) {
        throw new Error("Invalid categories response");
      }

      setCategories(categoriesResponse.categories);
      setProducts(productsResponse.products);
      setLoaded(true);

    } catch (err) {
      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        setCategories([]);
        setProducts([]);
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

  // Count products in a category

  function countProducts(category) {
    return products.filter((product) => {
      const categoryId =
        product.categoryId ??
        product.category_id ??
        product.category?.id;

      if (categoryId != null) {
        return Number(categoryId) === Number(category.id);
      }

      const categoryName =
        product.categoryName ??
        product.category_name ??
        product.category?.name ??
        product.category;

      return categoryName === category.name;
    }).length;
  }

  // Calculate statistics

  const totalCategories = categories.length;

  const totalProducts = products.length;

  const emptyCategories = categories.filter(
    (category) => countProducts(category) === 0
  ).length;

  const stats = [
    {
      title: "Total Categories",
      value: totalCategories,
      icon: Layers,
    },
    {
      title: "Total Products",
      value: totalProducts,
      icon: Utensils,
    },
    {
      title: "Empty Categories",
      value: emptyCategories,
      icon: FolderOpen,
    },
  ];

  // Search categories

  const filteredCategories = categories
    .filter((category) =>
      category.name
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
    .sort((a, b) =>
      a.name.localeCompare(b.name)
    );

  // Open add category form

  function openAddForm() {
    setEditingCategory(null);
    setName("");
    setFormError("");
    setSuccess("");
    setShowForm(true);
  }

  // Open edit category form

  function openEditForm(category) {
    setEditingCategory(category);
    setName(category.name);
    setFormError("");
    setSuccess("");
    setShowForm(true);
  }

  // Close form

  function closeForm() {
    setShowForm(false);
    setEditingCategory(null);
    setName("");
    setFormError("");
  }

  // Save category

  async function handleSubmit(e) {
    e.preventDefault();

    if (actionLock.current) return;

    setFormError("");
    setSuccess("");

    const categoryName = name.trim();

    // Validate name

    if (
      categoryName.length < 2 ||
      categoryName.length > 100
    ) {
      setFormError(
        "Category name must be between 2 and 100 characters."
      );

      return;
    }

    // Check duplicate categories

    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() ===
          categoryName.toLowerCase() &&
        Number(category.id) !==
          Number(editingCategory?.id)
    );

    if (duplicate) {
      setFormError(
        "A category with this name already exists."
      );

      return;
    }

    actionLock.current = true;
    setSaving(true);

    try {
      const categoryData = {
        name: categoryName,
      };

      const response = editingCategory
        ? await updateCategory(
            editingCategory.id,
            categoryData
          )
        : await createCategory(categoryData);

      if (!response.success) {
        setFormError(
          response.message ||
          "Unable to save category."
        );

        return;
      }

      setSuccess(
        editingCategory
          ? "Category updated successfully."
          : "Category created successfully."
      );

      closeForm();

      // Update admin and customer data

      await Promise.all([
        loadData(),
        refreshCatalog(),
      ]);

    } catch (err) {
      setFormError(getApiError(err));

    } finally {
      actionLock.current = false;
      setSaving(false);
    }
  }

  // Delete category

  async function handleDelete(category) {
    if (actionLock.current) return;

    setError("");
    setSuccess("");

    const productCount = countProducts(category);

    if (productCount > 0) {
      setError(
        "This category cannot be deleted because it contains products."
      );

      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    actionLock.current = true;
    setDeletingId(category.id);

    try {
      const response = await deleteCategory(
        category.id
      );

      if (!response.success) {
        setError(
          response.message ||
          "Unable to delete category."
        );

        return;
      }

      setSuccess(
        "Category deleted successfully."
      );

      await Promise.all([
        loadData(),
        refreshCatalog(),
      ]);

    } catch (err) {
      setError(getApiError(err));

    } finally {
      actionLock.current = false;
      setDeletingId(null);
    }
  }

  // Initial loading

  if (loading) {
    return (
      <div className="text-center py-5">

        <LoadingSpinner />

        <p className="mt-3">
          Loading categories...
        </p>

      </div>
    );
  }

  return (
    <div>

      {/* Header */}

      <div className="admin-section-header">

        <div>

          <h1>Categories Management</h1>

          <p>
            Organize and manage restaurant categories.
          </p>

        </div>

        {!showForm && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddForm}
            disabled={
              !loaded ||
              saving ||
              deletingId !== null
            }
          >
            <Plus size={18} /> Add Category
          </button>
        )}

      </div>

      {/* Success message */}

      {success && (
        <div
          className="alert alert-success"
          role="status"
        >
          {success}
        </div>
      )}

      {/* Error message */}

      {error && (
        <div
          className="alert alert-danger"
          role="alert"
        >

          <p className="mb-2">
            {error}
          </p>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={loadData}
            disabled={refreshing}
          >
            Try Again
          </button>

        </div>
      )}

      {/* Statistics */}

      <div className="admin-stats">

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

      {/* Add / Edit Form */}

      {showForm && (
        <div className="dashboard-panel mb-4">

          <div className="dashboard-panel-header">

            <h3>
              {editingCategory
                ? "Edit Category"
                : "Add New Category"}
            </h3>

            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={closeForm}
              disabled={saving}
              aria-label="Close form"
            >
              <X size={18} />
            </button>

          </div>

          {formError && (
            <div
              className="alert alert-danger"
              role="alert"
            >
              {formError}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="admin-category-form"
            noValidate
          >

            <label htmlFor="category-name">
              Category Name *
            </label>

            <input
              id="category-name"
              type="text"
              className="form-control mt-2"
              placeholder="Example: Sandwiches"
              value={name}
              maxLength={100}
              disabled={saving}
              onChange={(e) => {
                setName(e.target.value);
                setFormError("");
              }}
            />

            <small className="text-muted d-block mt-2">
              Enter a unique category name.
            </small>

            <div className="d-flex flex-wrap gap-2 mt-4">

              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                <Save size={17} />

                {" "}

                {saving
                  ? "Saving..."
                  : editingCategory
                    ? "Save Changes"
                    : "Create Category"}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

            </div>

          </form>

        </div>
      )}

      {/* Categories Table */}

      <div className="dashboard-panel">

        <div className="dashboard-panel-header">

          <h3>All Categories</h3>

          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={loadData}
            disabled={
              refreshing ||
              saving ||
              deletingId !== null
            }
          >
            <RefreshCw size={15} />

            {" "}

            {refreshing ? "Updating..." : "Refresh"}
          </button>

        </div>

        {/* Search */}

        <input
          type="search"
          className="form-control mb-4"
          placeholder="Search categories..."
          aria-label="Search categories"
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        {!loaded ? (

          <div className="text-center py-5">
            Categories unavailable.
          </div>

        ) : filteredCategories.length === 0 ? (

          <div className="text-center py-5">

            <Layers
              size={50}
              className="text-success mb-3"
            />

            <h5>No categories found</h5>

            <p className="text-muted">
              Try another search or create a category.
            </p>

            {search && (
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={() => setSearch("")}
              >
                Clear Search
              </button>
            )}

          </div>

        ) : (

          <>

            <p className="text-muted small">

              Showing {filteredCategories.length} of{" "}
              {categories.length} categories

            </p>

            <div className="table-responsive">

              <table className="table admin-table align-middle">

                <thead>

                  <tr>
                    <th>ID</th>
                    <th>Category</th>
                    <th>Products</th>
                    <th>Created At</th>
                    <th>Actions</th>
                  </tr>

                </thead>

                <tbody>

                  {filteredCategories.map((category) => {

                    const productCount =
                      countProducts(category);

                    const createdAt =
                      category.createdAt ??
                      category.created_at;

                    return (
                      <tr key={category.id}>

                        <td>#{category.id}</td>

                        <td>

                          <div className="admin-category-cell">

                            <div className="admin-category-icon">
                              <Layers size={22} />
                            </div>

                            <strong>
                              {category.name}
                            </strong>

                          </div>

                        </td>

                        <td>

                          <span className="admin-category-count">

                            {productCount}{" "}

                            {productCount === 1
                              ? "Product"
                              : "Products"}

                          </span>

                        </td>

                        <td>

                          {createdAt
                            ? new Date(
                                createdAt
                              ).toLocaleDateString()
                            : "—"}

                        </td>

                        <td>

                          <div className="admin-table-actions">

                            <button
                              type="button"
                              className="btn btn-outline-primary btn-sm"
                              onClick={() =>
                                openEditForm(category)
                              }
                              disabled={
                                saving ||
                                deletingId !== null
                              }
                              title="Edit Category"
                              aria-label={`Edit ${category.name}`}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() =>
                                handleDelete(category)
                              }
                              disabled={
                                productCount > 0 ||
                                saving ||
                                deletingId !== null
                              }
                              title={
                                productCount > 0
                                  ? "Category contains products"
                                  : "Delete Category"
                              }
                              aria-label={`Delete ${category.name}`}
                            >

                              {deletingId === category.id
                                ? "..."
                                : <Trash2 size={16} />}

                            </button>

                          </div>

                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>

          </>

        )}

        <div className="admin-category-note">

          <Layers size={18} />

          <span>
            Categories containing products cannot be deleted.
            Move or remove their products first.
          </span>

        </div>

      </div>

    </div>
  );
}