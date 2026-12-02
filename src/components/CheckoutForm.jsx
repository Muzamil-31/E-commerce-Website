import { Formik, Form } from "formik";
import { useAuth } from "../hooks/useAuth";
import { checkoutValidation } from "../validation/checkoutValidation";
import FormInput from "./FormInput";

function CheckoutForm({ onPlaceOrder }) {
  const { user } = useAuth();

  return (
    <div className="border border-gray-200 rounded-xl p-6">
      <h2 className="text-2xl font-bold mb-6">Shipping Details</h2>

      <Formik
        initialValues={{
          fullName: user?.displayName || "",
          email: user?.email || "",
          phone: "",
          address: "",
          city: "",
          state: "",
          pincode: "",
        }}
        validationSchema={checkoutValidation}
        onSubmit={onPlaceOrder}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-5">
            <FormInput
              label="Full Name"
              name="fullName"
              placeholder="Enter full name"
            />

            <FormInput
              label="Email Address"
              name="email"
              type="email"
              placeholder="Enter email"
            />

            <FormInput
              label="Phone Number"
              name="phone"
              type="tel"
              placeholder="Enter mobile number"
            />

            <FormInput
              label="Shipping Address"
              name="address"
              placeholder="Enter your address"
            />

            <div className="grid sm:grid-cols-2 gap-4">
              <FormInput label="City" name="city" placeholder="Enter city" />

              <FormInput label="State" name="state" placeholder="Enter state" />
            </div>

            <FormInput
              label="PIN Code"
              name="pincode"
              placeholder="Enter PIN code"
            />

            {/* Payment Method */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold mb-3">Payment Method</h3>

              <label className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment"
                  checked
                  readOnly
                  className="accent-black"
                />
                Cash on Delivery
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black text-white py-3 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Placing Order..." : "Place Order"}
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
}

export default CheckoutForm;
