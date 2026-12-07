import { Formik, Form, Field, ErrorMessage } from "formik";
import { FiMail, FiArrowRight } from "react-icons/fi";

import { useNewsletter } from "../../../hooks/useNewsletter";
import { newsletterValidation } from "../../../validation/newsletterValidation";

function Newsletter() {
  const { mutateAsync, isPending } = useNewsletter();

  async function handleSubmit(values, { resetForm }) {
    try {
      await mutateAsync(values);
      resetForm();
    } catch {
      // Error handled by useNewsletter
    }
  }

  return (
    <section className="bg-[#f5f2ed] py-16 md:py-24 px-6">
      <div className="max-w-2xl mx-auto text-center">
        {/* Newsletter Icon */}
        <FiMail
          size={38}
          strokeWidth={1.3}
          className="mx-auto mb-6"
          aria-hidden="true"
        />

        {/* Section Heading */}
        <p className="text-xs uppercase tracking-[0.3em] text-gray-600 mb-4">
          The ShopNest Edit
        </p>

        <h2 className="font-serif text-4xl md:text-5xl">Stay in the Loop</h2>

        <p className="text-gray-600 mt-5 leading-relaxed">
          Be the first to discover new collections, exclusive offers and the
          latest arrivals.
        </p>

        {/* Newsletter Form */}
        <Formik
          initialValues={{
            email: "",
            consent: false,
          }}
          validationSchema={newsletterValidation}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="mt-8">
              <div className="flex flex-col sm:flex-row">
                <label htmlFor="newsletterEmail" className="sr-only">
                  Email address
                </label>

                <Field
                  id="newsletterEmail"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  className="w-full min-w-0 bg-white border border-gray-400 px-5 py-4 text-sm focus:border-black"
                />

                <button
                  type="submit"
                  disabled={isPending || isSubmitting}
                  className="flex items-center justify-center gap-3 bg-black text-white px-8 py-4 text-xs uppercase tracking-widest hover:bg-gray-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPending ? "Subscribing..." : "Subscribe"}

                  <FiArrowRight aria-hidden="true" />
                </button>
              </div>

              <ErrorMessage
                name="email"
                component="p"
                className="text-red-600 text-sm mt-2 text-left"
              />

              {/* Email Consent */}
              <label className="flex items-start gap-3 mt-5 text-sm text-gray-600 text-left cursor-pointer">
                <Field
                  type="checkbox"
                  name="consent"
                  className="w-4 h-4 mt-0.5 accent-black shrink-0"
                />

                <span>
                  I agree to receive promotional emails, product updates and
                  exclusive offers from ShopNest.
                </span>
              </label>

              <ErrorMessage
                name="consent"
                component="p"
                className="text-red-600 text-sm mt-2 text-left"
              />
            </Form>
          )}
        </Formik>
      </div>
    </section>
  );
}

export default Newsletter;
