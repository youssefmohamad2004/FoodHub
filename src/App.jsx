import React from "react";
import { Routes, Route } from "react-router-dom";

// Layout Components
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ScrollToTop from "./components/common/ScrollToTop";

// Public Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Menu from "./pages/Menu";
import FoodDetails from "./pages/FoodDetails";
import Cart from "./pages/Cart";
import Contact from "./pages/Contact";

// Order Pages
import Checkout from "./pages/Checkout";
import OrderTracking from "./pages/OrderTracking";
import OrderSuccess from "./pages/OrderSuccess";

// Authentication Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// Authentication Protection
import ProtectedRoute from "./components/auth/ProtectedRoute";

// Dashboard Pages
import CustomerDashboard from "./pages/CustomerDashboard";
import AdminDashboard from "./pages/AdminDashboard";

// Error Pages
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
      <ScrollToTop />

      <Navbar />

      <main>
        <Routes>

          {/* Public Routes */}

          <Route path="/" element={<Home />} />

          <Route path="/about" element={<About />} />

          <Route path="/menu" element={<Menu />} />

          <Route
            path="/menu/:id"
            element={<FoodDetails />}
          />

          <Route path="/cart" element={<Cart />} />

          <Route
            path="/contact"
            element={<Contact />}
          />

          {/* Authentication Routes */}

          <Route path="/login" element={<Login />} />

          <Route path="/signup" element={<Signup />} />

          {/* Protected Checkout Route */}

          <Route
            path="/checkout"
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <Checkout />
              </ProtectedRoute>
            }
          />

          {/* Protected Order Success Route */}

          <Route
            path="/order-success"
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <OrderSuccess />
              </ProtectedRoute>
            }
          />

          {/* Order Tracking Route */}

          <Route
  path="/orders/:orderId"
  element={
    <ProtectedRoute
      allowedRoles={["customer", "admin"]}
    >
      <OrderTracking />
    </ProtectedRoute>
  }
/>

          {/* Customer Dashboard */}

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard */}

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Unauthorized Page */}

          <Route
            path="/unauthorized"
            element={<Unauthorized />}
          />

          {/* 404 Not Found */}

          <Route path="*" element={<NotFound />} />

        </Routes>
      </main>

      <Footer />
    </>
  );
}