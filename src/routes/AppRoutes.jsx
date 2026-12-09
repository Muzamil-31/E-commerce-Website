import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import AdminRoute from "./AdminRoute";
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import Loader from "../components/common/Loader";

// Lazy loading pages
//user pages
const Home = lazy(() => import("../pages/Home"));
const Products = lazy(() => import("../pages/Products"));
const ProductDetails = lazy(() => import("../pages/ProductDetails"));
const Cart = lazy(() => import("../pages/Cart"));
const Wishlist = lazy(() => import("../pages/Wishlist"));
const Checkout = lazy(() => import("../pages/Checkout"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/ResetPassword"));
const Profile = lazy(() => import("../pages/Profile"));
const NotFound = lazy(() => import("../pages/NotFound"));
//admin pages
const Dashboard = lazy(() => import("../admin/pages/Dashboard"));
const AdminLayout = lazy(() => import("../admin/layouts/AdminLayout"));
const ManageProducts = lazy(() => import("../admin/pages/ManageProducts"));
const AddProduct = lazy(() => import("../admin/pages/AddProduct"));
const ManageCategories = lazy(() => import("../admin/pages/ManageCategories"));
const EditProduct = lazy(() => import("../admin/pages/EditProduct"));
const Inventory = lazy(() => import("../admin/pages/Inventory"));
const ManageOrders = lazy(() => import("../admin/pages/ManageOrders"));
const OrderDetails = lazy(() => import("../admin/pages/OrderDetails"));
const ManageCustomers = lazy(() => import("../admin/pages/ManageCustomers"));
const CustomerDetails = lazy(() => import("../admin/pages/CustomerDetails"));
const MyOrders = lazy(() => import("../pages/MyOrders"));
const MyOrderDetails = lazy(() => import("../pages/MyOrderDetails"));
const ManageReviews = lazy(() => import("../admin/pages/ManageReviews"));
//payment QR
const Payment = lazy(() => import("../pages/Payment"));
const ManagePayments = lazy(() => import("../pages/admin/ManagePayments"));
function AppRoutes() {
  return (
    <Suspense fallback={<Loader message="Loading page..." />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/payment/:orderId" element={<Payment />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/orders" element={<MyOrders />} />
            <Route path="/orders/:id" element={<MyOrderDetails />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />

            <Route path="products" element={<ManageProducts />} />

            <Route path="products/add" element={<AddProduct />} />

            <Route path="products/edit/:id" element={<EditProduct />} />

            <Route path="categories" element={<ManageCategories />} />

            <Route path="inventory" element={<Inventory />} />

            <Route path="orders" element={<ManageOrders />} />

            <Route path="orders/:id" element={<OrderDetails />} />

            <Route path="payments" element={<ManagePayments />} />
            <Route path="customers" element={<ManageCustomers />} />

            <Route path="customers/:id" element={<CustomerDetails />} />

            <Route path="reviews" element={<ManageReviews />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
