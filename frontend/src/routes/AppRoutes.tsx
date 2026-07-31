import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminRoute from "../components/AdminRoute";
import CustomerLayout from "../layouts/CustomerLayout";
import AdminLayout from "../layouts/AdminLayout";

// Lazy Loaded Pages
const Home = React.lazy(() => import('../pages/Home'));
const Login = React.lazy(() => import('../pages/Login'));
const Category = React.lazy(() => import('../pages/Category'));
const SubCategory = React.lazy(() => import('../pages/SubCategory'));
const NutsAndBoltsPage = React.lazy(() => import('../pages/NutsAndBoltsPage'));
const Register = React.lazy(() => import('../pages/Register'));
const Wishlist = React.lazy(() => import('../pages/Wishlist'));
const CustomerAccount = React.lazy(() => import('../pages/CustomerAccount'));
const ProductDetail = React.lazy(() => import('../pages/ProductDetail'));
const AdminDashboard = React.lazy(() => import('../pages/admin/AdminDashboard'));
const ManageUsers = React.lazy(() => import('../pages/admin/ManageUsers'));
const Checkout = React.lazy(() => import('../pages/Checkout'));
const OrderSuccess = React.lazy(() => import('../pages/OrderSuccess'));
const AdminOrders = React.lazy(() => import('../pages/admin/AdminOrders'));

const PageLoader = () => (
    <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#ff9900] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-medium">Loading...</p>
    </div>
);

export default function AppRoutes() {
    return (
        <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
                <Routes>
                    {/* Public Routes */}
                    <Route element={<PublicLayout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/wishlist" element={<Wishlist />} />
                        <Route path="/products/bolts-nuts" element={<NutsAndBoltsPage />} />
                        <Route path="/products/:categoryId" element={<Category />} />
                        <Route path="/products/:categoryId/:subcategoryId" element={<SubCategory />} />
                        <Route path="/product/:productId" element={<ProductDetail />} />
                    </Route>

                    {/* Customer Portal Routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/order-success/:orderId" element={<OrderSuccess />} />
                        <Route element={<CustomerLayout />}>
                            <Route path="/account" element={<CustomerAccount />} />
                            {/* More customer routes can go here if we expand /account/* */}
                        </Route>
                    </Route>
                    
                    {/* Admin Routes */}
                    <Route element={<AdminRoute />}>
                        <Route element={<AdminLayout />}>
                            <Route path="/admin" element={<AdminDashboard />} />
                            <Route path="/admin/users" element={<ManageUsers />} />
                            <Route path="/admin/orders" element={<AdminOrders />} />
                            <Route path="/admin/products" element={<div className="p-4">Products Module Coming Soon</div>} />
                            <Route path="/admin/categories" element={<div className="p-4">Categories Module Coming Soon</div>} />
                            <Route path="/admin/settings" element={<div className="p-4">Settings Module Coming Soon</div>} />
                        </Route>
                    </Route>
                    {/* Catch-all and redirects */}
                    <Route path="/dashboard" element={<Navigate to="/account" replace />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Suspense>
        </BrowserRouter>
    );
}