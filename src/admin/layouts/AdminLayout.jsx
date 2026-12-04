import { useState, Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";

import AdminSidebar from "../components/layout/AdminSidebar";
import AdminNavbar from "../components/layout/AdminNavbar";
// import AdminSidebar from "./AdminSidebar";
import Loader from "../../components/common/Loader";
import ErrorBoundary from "../../components/common/ErrorBoundary";

function AdminLayout() {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminSidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />

      <div className="lg:ml-64 min-h-screen">
        <AdminNavbar onMenuClick={() => setIsOpen(true)} />

        <main className="p-4 md:p-6 lg:p-8">
          <ErrorBoundary key={pathname}>
            <Suspense fallback={<Loader />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
