import api from "./api";

// Get all categories
export async function getCategories() {
  const response = await api.get("/categories");

  return response.data;
}

// Get a single category
export async function getCategory(id) {
  const response = await api.get(`/categories/${id}`);

  return response.data;
}

// Create a category (Admin)
export async function createCategory(data) {
  const response = await api.post("/categories", data);

  return response.data;
}

// Update a category (Admin)
export async function updateCategory(id, data) {
  const response = await api.put(
    `/categories/${id}`,
    data
  );

  return response.data;
}

// Delete a category (Admin)
export async function deleteCategory(id) {
  const response = await api.delete(`/categories/${id}`);

  return response.data;
}