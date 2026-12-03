import { Field, useFormikContext } from "formik";
import { PAYMENT_METHODS } from "../../utils/paymentMethods";
import FormInput from "../common/FormInput";

function PaymentMethods() {
  const { values, setValues, setFieldTouched } = useFormikContext();

  const handlePaymentChange = (method) => {
    setFieldTouched("upiId", false, false);
    setFieldTouched("transactionReference", false, false);

    setValues((previous) => ({
      ...previous,
      paymentMethod: method,
      upiId: "",
      transactionReference: "",
    }));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Payment Method</h2>

      <p className="text-sm text-gray-500">
        Choose your preferred payment method.
      </p>

      {/* Payment Options */}
      <div className="space-y-3">
        {PAYMENT_METHODS.map((method) => (
          <label
            key={method.value}
            className={`flex items-center gap-4
              border rounded-lg p-4 cursor-pointer
              transition-colors ${
                values.paymentMethod === method.value
                  ? "border-black bg-gray-50"
                  : "border-gray-200 hover:bg-gray-50"
              }`}
          >
            <Field
              type="radio"
              name="paymentMethod"
              value={method.value}
              onChange={() => handlePaymentChange(method.value)}
              className="w-4 h-4 accent-black"
            />

            <div>
              <h3 className="font-semibold">{method.label}</h3>

              <p className="text-sm text-gray-500">{method.description}</p>
            </div>
          </label>
        ))}
      </div>

      {/* UPI Payment */}
      {values.paymentMethod === "UPI" && (
        <div
          className="border border-gray-200
          rounded-lg p-4 space-y-4"
        >
          <FormInput
            label="Demo UPI ID"
            name="upiId"
            type="text"
            placeholder="demo@upi"
          />

          <div className="flex flex-wrap gap-2">
            {["Google Pay", "PhonePe", "Paytm", "BHIM"].map((app) => (
              <span
                key={app}
                className="border border-gray-200
                  rounded-md px-3 py-2 text-xs"
              >
                {app}
              </span>
            ))}
          </div>

          <p className="text-xs text-gray-500">
            Demo payment only. Do not enter real payment credentials.
          </p>
        </div>
      )}

      {/* Bank Transfer */}
      {values.paymentMethod === "Bank Account Transfer" && (
        <div
          className="border border-gray-200
          rounded-lg p-4 space-y-4"
        >
          <h3 className="font-semibold">Bank Transfer Details</h3>

          <div
            className="bg-gray-100 rounded-lg
            p-4 space-y-3 text-sm"
          >
            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Account Holder</span>
              <span>ShopNest Demo</span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Account Number</span>
              <span>XXXX XXXX 1234</span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">IFSC Code</span>
              <span>DEMO0000000</span>
            </div>
          </div>

          <FormInput
            label="Demo Transaction Reference"
            name="transactionReference"
            type="text"
            placeholder="DEMO123456"
          />

          <p className="text-xs text-gray-500">
            These are demonstration details. Do not transfer actual money.
          </p>
        </div>
      )}

      {/* Cash on Delivery */}
      {values.paymentMethod === "Cash on Delivery" && (
        <p
          className="bg-gray-50 rounded-lg p-4
          text-sm text-gray-600"
        >
          Pay for your order when it is delivered.
        </p>
      )}
    </div>
  );
}

export default PaymentMethods;
