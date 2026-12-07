import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";
function NotFound() {
  return (
    <section className="min-h-[65vh] flex flex-col items-center justify-center text-center px-6">
      <SEO title="Admin Dashboard" noIndex />
      <h1 className="text-8xl md:text-9xl font-bold">404</h1>

      <h2 className="text-2xl font-semibold mt-4">Page Not Found</h2>

      <p className="text-gray-500 mt-4">
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="bg-black text-white px-8 py-3 rounded-lg mt-8 hover:bg-gray-800"
      >
        Back to Home
      </Link>
    </section>
  );
}

export default NotFound;
