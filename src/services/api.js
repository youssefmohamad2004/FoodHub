import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("foodhub_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

// Handle API errors
export function getApiError(error) {
  const data = error.response?.data;

  if (data?.errors?.length) {
    return data.errors
      .map((item) => item.message)
      .join(", ");
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (error.code === "ECONNABORTED") {
    return "Request timed out. Please try again.";
  }

  if (!error.response) {
    return "Cannot connect to the server.";
  }

  return "Something went wrong.";
}

export default api;