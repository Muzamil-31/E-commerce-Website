import { Formik, Form } from "formik";
import { FiInfo } from "react-icons/fi";

import { useAuth } from "../../hooks/useAuth";
import { checkoutValidation } from "../../validation/checkoutValidation";

import FormInput from "../common/FormInput";
import PaymentMethods from "./PaymentMethods";

function CheckoutForm({ onSubmit, isPending }) {
  const { user } = useAuth();

  return (
    <Formik
      initialValues={{
        fullName: user?.displayName || "",
        email: user?.email || "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        paymentMethod: "Cash on Delivery",
      }}
      validationSchema={checkoutValidation}
      onSubmit={onSubmit}
    >
      {({ values, isSubmitting }) => (
        <Form className="space-y-6">
          {/* Shipping Information */}
          <div className="border border-gray-200 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold">Shipping Information</h2>

            <FormInput
              label="Full Name"
              name="fullName"
              type="text"
              placeholder="Enter your full name"
            />

            <FormInput
              label="Email"
              name="email"
              type="email"
              placeholder="Enter your email"
            />

            <FormInput
              label="Phone Number"
              name="phone"
              type="tel"
              placeholder="Enter phone number"
            />

            <FormInput
              label="Address"
              name="address"
              type="text"
              placeholder="Enter your address"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="City"
                name="city"
                type="text"
                placeholder="Enter city"
              />

              <FormInput
                label="State"
                name="state"
                type="text"
                placeholder="Enter state"
              />
            </div>

            <FormInput
              label="PIN Code"
              name="pincode"
              type="text"
              placeholder="Enter PIN code"
            />
          </div>

          {/* Payment Methods */}
          <div className="border border-gray-200 rounded-xl p-6">
            <PaymentMethods />

            {/* UPI Information */}
            {values.paymentMethod === "UPI" && (
              <div className="flex items-start gap-3 bg-gray-100 rounded-lg p-4 mt-5">
                <FiInfo
                  size={20}
                  className="shrink-0 text-gray-600"
                  aria-hidden="true"
                />

                <div>
                  <p className="text-sm font-medium">Scan & Pay using UPI</p>

                  <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                    Your unique QR code will be generated with your order amount
                    after you click Proceed to Payment.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isPending || isSubmitting}
            className="w-full bg-black text-white py-3 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending || isSubmitting
              ? "Processing..."
              : values.paymentMethod === "UPI"
                ? "Proceed to Payment"
                : "Place Order"}
          </button>
        </Form>
      )}
    </Formik>
  );
}

export default CheckoutForm;
