import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import { getApiError } from "../services/api";

const CatalogContext = createContext(null);

// Convert JSON strings into arrays
function parseArray(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

// Convert database values into booleans
function toBoolean(value) {
  return (
    value === true ||
    value === 1 ||
    value === "1" ||
    value === "true"
  );
}

// Convert backend product into frontend format
function normalizeProduct(product, categoryList) {
  const categoryId =
    product.categoryId ?? product.category_id;

  const matchedCategory = categoryList.find(
    (category) =>
      Number(category.id) === Number(categoryId)
  );

  const categoryName =
    typeof product.category === "string"
      ? product.category
      : product.category?.name;

  return {
    id: Number(product.id),

    name: product.name,

    slug: product.slug,

    category:
      categoryName ||
      product.categoryName ||
      product.category_name ||
      matchedCategory?.name ||
      "Uncategorized",

    categoryId: Number(categoryId),

    price: Number(product.price),

    image: product.image,

    fallbackImage:
      product.fallbackImage ??
      product.fallback_image ??
      "/images/banners/hero.svg",

    description: product.description || "",

    ingredients: parseArray(product.ingredients),

    rating: Number(product.rating || 0),

    reviewCount: Number(
      product.reviewCount ??
      product.review_count ??
      0
    ),

    prepTime: Number(
      product.prepTime ??
      product.prep_time ??
      15
    ),

    isPopular: toBoolean(
      product.isPopular ?? product.is_popular
    ),

    isFeatured: toBoolean(
      product.isFeatured ?? product.is_featured
    ),

    isAvailable: toBoolean(
      product.isAvailable ??
      product.is_available ??
      true
    ),

    extras: parseArray(product.extras).map(
      (extra) => ({
        ...extra,
        price: Number(extra.price),
      })
    ),
  };
}

export function useCatalog() {
  return useContext(CatalogContext);
}

export function CatalogProvider({ children }) {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [categoryRecords, setCategoryRecords] =
    useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load products and categories from backend
  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [productsResponse, categoriesResponse] =
        await Promise.all([
          getProducts(),
          getCategories(),
        ]);

      const productList = productsResponse.products;
      const categoryList = categoriesResponse.categories;

      if (
        !Array.isArray(productList) ||
        !Array.isArray(categoryList)
      ) {
        throw new Error("Invalid catalog response");
      }

      const normalizedFoods = productList.map(
        (product) =>
          normalizeProduct(product, categoryList)
      );

      setFoods(normalizedFoods);

      setCategoryRecords(categoryList);

      setCategories([
        "All",
        ...categoryList.map(
          (category) => category.name
        ),
      ]);

    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Load catalog when application starts
  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  return (
    <CatalogContext.Provider
      value={{
        foods,
        categories,
        categoryRecords,
        loading,
        error,
        refreshCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}