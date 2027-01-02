// Format prices in USD
export const money = (n) =>
  "$" + Number(n || 0).toFixed(2);

// Convert dollars to cents
const toCents = (value) =>
  Math.round(Number(value) * 100);

// Calculate item price including extras
export const itemUnitPrice = (item) => {
  const basePrice = toCents(item.price);

  const extrasPrice = (item.selectedExtras || [])
    .reduce(
      (sum, extra) => sum + toCents(extra.price),
      0
    );

  return (basePrice + extrasPrice) / 100;
};

// Calculate estimated order totals
export const totals = (items, coupon = "") => {
  const subtotalCents = items.reduce(
    (sum, item) =>
      sum +
      toCents(itemUnitPrice(item)) * item.quantity,
    0
  );

  const discountCents =
    coupon.trim().toUpperCase() === "FOOD10"
      ? Math.round(subtotalCents * 0.1)
      : 0;

  const deliveryCents =
    items.length === 0 || subtotalCents >= 4000
      ? 0
      : 300;

  return {
    subtotal: subtotalCents / 100,

    discount: discountCents / 100,

    delivery: deliveryCents / 100,

    total:
      Math.max(
        0,
        subtotalCents -
          discountCents +
          deliveryCents
      ) / 100,
  };
};