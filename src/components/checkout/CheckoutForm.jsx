import { Formik, Form } from "formik";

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
        upiId: "",
        transactionReference: "",
      }}
      validationSchema={checkoutValidation}
      onSubmit={onSubmit}
    >
      {({ isSubmitting }) => (
        <Form className="space-y-6">
          {/* Shipping Information */}
          <div
            className="border border-gray-200
            rounded-xl p-6 space-y-4"
          >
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

            <div
              className="grid grid-cols-1
              sm:grid-cols-2 gap-4"
            >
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
          <div
            className="border border-gray-200
            rounded-xl p-6"
          >
            <PaymentMethods />
          </div>

          {/* Place Order */}
          <button
            type="submit"
            disabled={isSubmitting || isPending}
            className="w-full bg-black text-white
            py-4 rounded-lg font-semibold
            cursor-pointer hover:bg-gray-800
            disabled:opacity-50
            disabled:cursor-not-allowed"
          >
            {isSubmitting || isPending ? "Placing Order..." : "Place Order"}
          </button>
        </Form>
      )}
    </Formik>
  );
}

export default CheckoutForm;
