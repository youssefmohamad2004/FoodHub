import React from "react";

export default function PriceFilter({
  value,
  onChange,
  max = 25,
}) {
  return (
    <label className="form-label d-block">
      Maximum price: ${value}

      <input
        className="form-range"
        type="range"
        min="0"
        max={max}
        step="1"
        value={value}
        onChange={(e) =>
          onChange(Number(e.target.value))
        }
      />
    </label>
  );
}