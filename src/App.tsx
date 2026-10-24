import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/admin/ProtectedRoute";
import { AdminLayout } from "./components/admin/AdminLayout";
import { HomePage } from "./pages/public/HomePage";
import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";
import { AdminProductFormPage } from "./pages/admin/AdminProductFormPage";
import { AdminCategoriesPage } from "./pages/admin/AdminCategoriesPage";

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Storefront Route */}
          <Route path="/" element={<HomePage />} />

          {/* Administrator Login */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Administrator Dashboard & Management Routes */}
          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              {/* /admin - Overview Dashboard */}
              <Route index element={<AdminDashboardPage />} />

              {/* /admin/products - Product Management List */}
              <Route path="products" element={<AdminProductsPage />} />

              {/* /admin/products/new - Add a New Product */}
              <Route path="products/new" element={<AdminProductFormPage />} />

              {/* /admin/products/:id/edit - Edit an Existing Product */}
              <Route path="products/:id/edit" element={<AdminProductFormPage />} />

              {/* /admin/categories - Category Management */}
              <Route path="categories" element={<AdminCategoriesPage />} />
            </Route>
          </Route>

          {/* Catch-all redirect to public storefront */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
