import React from "react";

import { useCatalog } from "../../context/CatalogContext";

export default function CategoryFilter({
  value,
  onChange,
}) {
  const { categories } = useCatalog();

  return (
    <div className="d-flex flex-wrap gap-2 mb-4">
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          className={
            value === category
              ? "btn btn-primary"
              : "btn btn-outline-primary"
          }
          onClick={() => onChange(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}