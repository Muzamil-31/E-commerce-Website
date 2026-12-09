import { Toaster } from "react-hot-toast";

import AppRoutes from "./routes/AppRoutes";
import AuthCacheSync from "./components/app/AuthCacheSync";
import SessionTimeout from "./components/auth/SessionTimeout";
import ScrollToTop from "./components/app/ScrollToTop";
import ErrorBoundary from "./components/common/ErrorBoundary";
import ProductSync from "./components/app/ProductSync";

function App() {
  return (
    <ErrorBoundary>
      <AuthCacheSync />
      <SessionTimeout />
      <ProductSync />

      <ScrollToTop />

      <AppRoutes />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
        }}
      />
    </ErrorBoundary>
  );
}

export default App;
