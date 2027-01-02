import api from "./api";

// Create a new order
export async function createOrder(data) {
  const response = await api.post("/orders", data);

  return response.data;
}

// Get customer orders
export async function getMyOrders() {
  const response = await api.get("/orders/my");

  return response.data;
}

// Get a specific order
export async function getOrder(id) {
  const response = await api.get(`/orders/${id}`);

  return response.data;
}

// Get all orders (Admin)
export async function getOrders() {
  const response = await api.get("/orders");

  return response.data;
}

// Update order status (Admin)
export async function updateOrderStatus(id, status) {
  const response = await api.patch(
    `/orders/${id}/status`,
    { status }
  );

  return response.data;
}