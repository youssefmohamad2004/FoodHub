import api from "./api";

// Send contact message

export async function sendMessage(data) {
  const response = await api.post(
    "/messages",
    data
  );

  return response.data;
}

// Get all messages

export async function getMessages() {
  const response = await api.get(
    "/messages"
  );

  return response.data;
}

// Get single message

export async function getMessage(id) {
  const response = await api.get(
    `/messages/${id}`
  );

  return response.data;
}

// Update message read status

export async function updateMessageStatus(
  id,
  isRead
) {
  const response = await api.patch(
    `/messages/${id}/read`,
    { isRead }
  );

  return response.data;
}

// Delete message

export async function deleteMessage(id) {
  const response = await api.delete(
    `/messages/${id}`
  );

  return response.data;
}