import api from "./api";

// Send a contact message (Public)
export async function sendMessage(data) {
  const response = await api.post("/messages", data);

  return response.data;
}

// Get all messages (Admin)
export async function getMessages() {
  const response = await api.get("/messages");

  return response.data;
}

// Get a specific message (Admin)
export async function getMessage(id) {
  const response = await api.get(`/messages/${id}`);

  return response.data;
}

// Delete a message (Admin)
export async function deleteMessage(id) {
  const response = await api.delete(`/messages/${id}`);

  return response.data;
}