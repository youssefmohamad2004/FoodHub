import React, { useState, useRef } from "react";

import {
  Plus,
  Trash2,
  Save,
  X,
} from "lucide-react";

import {
  createProduct,
  updateProduct,
} from "../../services/productService";

import { getApiError } from "../../services/api";

function toBoolean(value) {
  return (
    value === true ||
    value === 1 ||
    value === "1" ||
    value === "true"
  );
}

function toArray(value) {
  if (Array.isArray(value)) return value;

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ProductForm({
  product,
  categories,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(product);

  // Product form fields

  const [form, setForm] = useState({
    categoryId:
      product?.categoryId ??
      product?.category_id ??
      categories.find(
        (c) => c.name === product?.category
      )?.id ??
      categories[0]?.id ??
      "",

    name: product?.name || "",
    slug: product?.slug || "",
    price: product?.price ?? "",
    image: product?.image || "",

    fallbackImage:
      product?.fallbackImage ||
      product?.fallback_image ||
      "/images/banners/hero.svg",

    description: product?.description || "",

    rating: product?.rating ?? 0,

    reviewCount:
      product?.reviewCount ??
      product?.review_count ??
      0,

    prepTime:
      product?.prepTime ??
      product?.prep_time ??
      15,

    isPopular: toBoolean(
      product?.isPopular ?? product?.is_popular
    ),

    isFeatured: toBoolean(
      product?.isFeatured ?? product?.is_featured
    ),

    isAvailable: product
      ? toBoolean(
          product.isAvailable ??
          product.is_available ??
          true
        )
      : true,
  });

  // Ingredients and extras

  const [ingredients, setIngredients] = useState(
    toArray(product?.ingredients)
  );

  const [extras, setExtras] = useState(
    toArray(product?.extras)
  );

  const [ingredientInput, setIngredientInput] =
    useState("");

  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);

  const submitLock = useRef(false);

  // Generate product slug

  function generateSlug(name) {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // Update form fields

  function change(e) {
    const { name, value, checked, type } =
      e.target;

    setForm((previous) => ({
      ...previous,

      [name]:
        type === "checkbox"
          ? checked
          : value,

      ...(name === "name" && !isEditing
        ? { slug: generateSlug(value) }
        : {}),
    }));

    setError("");
  }

  // Add ingredient

  function addIngredient() {
    const value = ingredientInput.trim();

    if (!value) return;

    if (
      ingredients.some(
        (item) =>
          item.toLowerCase() ===
          value.toLowerCase()
      )
    ) {
      setError("This ingredient already exists.");
      return;
    }

    setIngredients((previous) => [
      ...previous,
      value,
    ]);

    setIngredientInput("");
    setError("");
  }

  // Remove ingredient

  function removeIngredient(index) {
    setIngredients((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  // Add extra

  function addExtra() {
    setExtras((previous) => [
      ...previous,
      {
        id: `extra-${crypto.randomUUID()}`,
        name: "",
        price: "",
      },
    ]);
  }

  // Update extra

  function changeExtra(index, field, value) {
    setExtras((previous) =>
      previous.map((extra, i) =>
        i === index
          ? { ...extra, [field]: value }
          : extra
      )
    );
  }

  // Remove extra

  function removeExtra(index) {
    setExtras((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  // Validate product

  function validate() {
    if (!Number.isInteger(Number(form.categoryId)) ||
        Number(form.categoryId) <= 0) {
      return "Please select a category.";
    }

    if (
      form.name.trim().length < 2 ||
      form.name.trim().length > 150
    ) {
      return "Please enter a valid product name.";
    }

    if (
      !form.slug.trim() ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)
    ) {
      return "Please enter a valid product slug.";
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) {
      return "Please enter a valid product price.";
    }

    if (!form.image.trim()) {
      return "Please enter an image URL or path.";
    }

    if (!form.description.trim()) {
      return "Please enter a product description.";
    }

    if (
      !Number.isFinite(Number(form.rating)) ||
      Number(form.rating) < 0 ||
      Number(form.rating) > 5
    ) {
      return "Rating must be between 0 and 5.";
    }

    if (
      !Number.isInteger(Number(form.reviewCount)) ||
      Number(form.reviewCount) < 0
    ) {
      return "Please enter a valid review count.";
    }

    if (
      !Number.isInteger(Number(form.prepTime)) ||
      Number(form.prepTime) <= 0
    ) {
      return "Please enter a valid preparation time.";
    }

    for (const extra of extras) {
      if (!extra.name.trim()) {
        return "Please enter a name for every extra.";
      }

      if (
        extra.price === "" ||
        !Number.isFinite(Number(extra.price)) ||
        Number(extra.price) < 0
      ) {
        return "Please enter a valid price for every extra.";
      }
    }

    return "";
  }

  // Save product

  async function submit(e) {
    e.preventDefault();

    if (submitLock.current) return;

    setError("");

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    submitLock.current = true;
    setSaving(true);

    try {
      const productData = {
        categoryId: Number(form.categoryId),

        name: form.name.trim(),

        slug: form.slug.trim(),

        price: Number(form.price),

        image: form.image.trim(),

        fallbackImage: form.fallbackImage.trim(),

        description: form.description.trim(),

        ingredients,

        rating: Number(form.rating),

        reviewCount: Number(form.reviewCount),

        prepTime: Number(form.prepTime),

        isPopular: form.isPopular,

        isFeatured: form.isFeatured,

        isAvailable: form.isAvailable,

        extras: extras.map((extra) => ({
          id: String(extra.id),
          name: extra.name.trim(),
          price: Number(extra.price),
        })),
      };

      const response = isEditing
        ? await updateProduct(
            product.id,
            productData
          )
        : await createProduct(productData);

      if (!response.success) {
        setError(
          response.message ||
          "Unable to save product."
        );

        return;
      }

      onSaved(
        isEditing
          ? "Product updated successfully."
          : "Product created successfully."
      );

    } catch (err) {
      setError(getApiError(err));

    } finally {
      submitLock.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="dashboard-panel">

      <div className="dashboard-panel-header">

        <h3>
          {isEditing
            ? "Edit Product"
            : "Add New Product"}
        </h3>

        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={onClose}
          disabled={saving}
          aria-label="Close product form"
        >
          <X size={18} />
        </button>

      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={submit} noValidate>

        <fieldset disabled={saving}>

          {/* Basic Information */}

          <h5 className="admin-form-title">
            Basic Information
          </h5>

          <div className="admin-form-grid">

            <label>
              Product Name *

              <input
                type="text"
                className="form-control"
                name="name"
                value={form.name}
                onChange={change}
                maxLength={150}
                placeholder="Classic Burger"
              />
            </label>

            <label>
              Slug *

              <input
                type="text"
                className="form-control"
                name="slug"
                value={form.slug}
                onChange={change}
                maxLength={150}
                placeholder="classic-burger"
              />
            </label>

            <label>
              Category *

              <select
                className="form-select"
                name="categoryId"
                value={form.categoryId}
                onChange={change}
              >
                <option value="">
                  Select Category
                </option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Price ($) *

              <input
                type="number"
                className="form-control"
                name="price"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={change}
                placeholder="10.00"
              />
            </label>

          </div>

          <label className="d-block mt-3">

            Description *

            <textarea
              className="form-control"
              name="description"
              rows={4}
              value={form.description}
              onChange={change}
              placeholder="Describe the product..."
            />

          </label>

          {/* Product Images */}

          <h5 className="admin-form-title">
            Product Images
          </h5>

          <div className="admin-form-grid">

            <label>
              Image URL or Path *

              <input
                type="text"
                className="form-control"
                name="image"
                value={form.image}
                onChange={change}
                maxLength={500}
                placeholder="https://example.com/image.jpg"
              />
            </label>

            <label>
              Fallback Image

              <input
                type="text"
                className="form-control"
                name="fallbackImage"
                value={form.fallbackImage}
                onChange={change}
                maxLength={255}
              />
            </label>

          </div>

          {form.image.trim() && (
            <img
              key={form.image}
              src={form.image}
              alt="Product preview"
              className="admin-image-preview"
              onError={(e) => {
                e.currentTarget.onerror = null;

                if (
                  e.currentTarget.getAttribute("src") !==
                  form.fallbackImage
                ) {
                  e.currentTarget.src =
                    form.fallbackImage ||
                    "/images/banners/hero.svg";
                }
              }}
            />
          )}

          {/* Additional Information */}

          <h5 className="admin-form-title">
            Additional Information
          </h5>

          <div className="admin-form-grid">

            <label>
              Preparation Time (minutes)

              <input
                type="number"
                className="form-control"
                name="prepTime"
                min="1"
                value={form.prepTime}
                onChange={change}
              />
            </label>

            <label>
              Rating (0–5)

              <input
                type="number"
                className="form-control"
                name="rating"
                min="0"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={change}
              />
            </label>

            <label>
              Review Count

              <input
                type="number"
                className="form-control"
                name="reviewCount"
                min="0"
                value={form.reviewCount}
                onChange={change}
              />
            </label>

          </div>

          {/* Ingredients */}

          <h5 className="admin-form-title">
            Ingredients
          </h5>

          <div className="d-flex gap-2">

            <input
              type="text"
              className="form-control"
              placeholder="Add ingredient..."
              value={ingredientInput}
              onChange={(e) =>
                setIngredientInput(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addIngredient();
                }
              }}
            />

            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={addIngredient}
            >
              <Plus size={18} />
            </button>

          </div>

          <div className="admin-ingredients">

            {ingredients.map((ingredient, index) => (
              <div
                className="admin-ingredient"
                key={index}
              >

                {ingredient}

                <button
                  type="button"
                  onClick={() =>
                    removeIngredient(index)
                  }
                  aria-label={`Remove ${ingredient}`}
                >
                  <X size={14} />
                </button>

              </div>
            ))}

          </div>

          {/* Extras */}

          <h5 className="admin-form-title">
            Product Extras
          </h5>

          {extras.length === 0 && (
            <p className="text-muted small">
              No extras added.
            </p>
          )}

          {extras.map((extra, index) => (
            <div
              className="admin-extra-row"
              key={extra.id}
            >

              <input
                type="text"
                className="form-control"
                placeholder="Extra name"
                aria-label="Extra name"
                value={extra.name}
                onChange={(e) =>
                  changeExtra(
                    index,
                    "name",
                    e.target.value
                  )
                }
              />

              <input
                type="number"
                className="form-control"
                placeholder="Price"
                aria-label="Extra price"
                min="0"
                step="0.01"
                value={extra.price}
                onChange={(e) =>
                  changeExtra(
                    index,
                    "price",
                    e.target.value
                  )
                }
              />

              <button
                type="button"
                className="btn btn-outline-danger"
                onClick={() => removeExtra(index)}
                aria-label="Remove extra"
              >
                <Trash2 size={17} />
              </button>

            </div>
          ))}

          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={addExtra}
          >
            <Plus size={16} /> Add Extra
          </button>

          {/* Product Settings */}

          <h5 className="admin-form-title">
            Product Settings
          </h5>

          <div className="admin-product-settings">

            <label className="form-check">

              <input
                type="checkbox"
                className="form-check-input"
                name="isAvailable"
                checked={form.isAvailable}
                onChange={change}
              />

              <span>Available for ordering</span>

            </label>

            <label className="form-check">

              <input
                type="checkbox"
                className="form-check-input"
                name="isPopular"
                checked={form.isPopular}
                onChange={change}
              />

              <span>Popular Product</span>

            </label>

            <label className="form-check">

              <input
                type="checkbox"
                className="form-check-input"
                name="isFeatured"
                checked={form.isFeatured}
                onChange={change}
              />

              <span>Featured Product</span>

            </label>

          </div>

          {/* Form Actions */}

          <div className="d-flex flex-wrap gap-3 mt-4">

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? (
                "Saving..."
              ) : (
                <>
                  <Save size={17} />

                  {" "}

                  {isEditing
                    ? "Save Changes"
                    : "Create Product"}
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

          </div>

        </fieldset>

      </form>

    </div>
  );
}