import { useEffect, useRef, useState, Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";

import AdminSidebar from "../components/layout/AdminSidebar";
import AdminNavbar from "../components/layout/AdminNavbar";
import Loader from "../../components/common/Loader";
import ErrorBoundary from "../../components/common/ErrorBoundary";

function AdminLayout() {
  const [isOpen, setIsOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const opener = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!isOpen) return;

    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setIsOpen(false);
    const handleKey = (event) => {
      if (event.key === "Escape") close();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", handleKey);

    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
      if (!desktop.matches) opener.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <div className="min-h-screen overflow-x-clip bg-gray-100 dark:bg-(--shopnest-page)">
      <AdminSidebar
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
      />

      <div
        inert={isOpen}
        className={`min-h-screen lg:transition-[margin-left] duration-300 ease-in-out motion-reduce:duration-0 ${
          collapsed ? "lg:ml-21" : "lg:ml-64"
        }`}
      >
        <AdminNavbar
          onMenuClick={(event) => {
            opener.current = event.currentTarget;
            setIsOpen(true);
          }}
        />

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
