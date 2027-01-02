import api from "./api";

// Get all products
export async function getProducts(params = {}) {
  const response = await api.get("/products", {
    params,
  });

  return response.data;
}

// Get a single product
export async function getProduct(id) {
  const response = await api.get(`/products/${id}`);

  return response.data;
}

// Create a product (Admin)
export async function createProduct(data) {
  const response = await api.post("/products", data);

  return response.data;
}

// Update a product (Admin)
export async function updateProduct(id, data) {
  const response = await api.put(
    `/products/${id}`,
    data
  );

  return response.data;
}

// Delete a product (Admin)
export async function deleteProduct(id) {
  const response = await api.delete(`/products/${id}`);

  return response.data;
}