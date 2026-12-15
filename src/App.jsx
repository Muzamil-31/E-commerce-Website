import { Toaster } from "react-hot-toast";

import AppRoutes from "./routes/AppRoutes";
import SessionTimeout from "./components/auth/SessionTimeout";
import ScrollToTop from "./components/app/ScrollToTop";
import ErrorBoundary from "./components/common/ErrorBoundary";
import ProductSync from "./components/app/ProductSync";

function App() {
  return (
    <ErrorBoundary>
      <SessionTimeout />
      <ProductSync />

      <ScrollToTop />

      <AppRoutes />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          className: "shopnest-toast",
        }}
      />
    </ErrorBoundary>
  );
}

export default App;
