import { Toaster } from "react-hot-toast";

import AppRoutes from "./routes/AppRoutes";
import AuthCacheSync from "./components/AuthCacheSync";
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ErrorBoundary";
import ProductSync from "./components/ProductSync";

function App() {
  return (
    <ErrorBoundary>
      <AuthCacheSync />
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
