import { Formik, Form, Field, ErrorMessage } from "formik";

import { FiCheckCircle, FiInfo } from "react-icons/fi";

import { useSubmitPayment } from "../../hooks/usePayment";
import { paymentValidation } from "../../validation/paymentValidation";

function PaymentReferenceForm({ orderId }) {
  const { mutateAsync, isPending } = useSubmitPayment();

  async function handleSubmit(values, { resetForm }) {
    try {
      await mutateAsync({
        orderId,
        transactionReference: values.transactionReference,
      });

      resetForm();
    } catch {
      // Error handled by mutation hook
    }
  }

  return (
    <div className="border border-gray-200 rounded-xl bg-white p-6">
      <h3 className="text-xl font-semibold">Payment Confirmation</h3>

      <p className="text-sm text-gray-500 mt-2">
        After completing your UPI payment, enter the transaction reference from
        your payment app.
      </p>

      <Formik
        initialValues={{
          transactionReference: "",
        }}
        validationSchema={paymentValidation}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="mt-6">
            <label
              htmlFor="transactionReference"
              className="block text-sm font-medium mb-2"
            >
              UPI Transaction Reference / UTR
            </label>

            <Field
              id="transactionReference"
              name="transactionReference"
              type="text"
              autoComplete="off"
              maxLength={35}
              placeholder="Enter transaction reference"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm"
            />

            <ErrorMessage
              name="transactionReference"
              component="p"
              className="text-red-600 text-xs mt-2"
            />

            <button
              type="submit"
              disabled={isPending || isSubmitting || !orderId}
              className="flex items-center justify-center gap-2 w-full bg-black text-white rounded-lg py-3 mt-5 cursor-pointer hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiCheckCircle size={18} aria-hidden="true" />

              {isPending ? "Submitting..." : "Submit Payment for Verification"}
            </button>
          </Form>
        )}
      </Formik>

      <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-100 rounded-lg p-4 mt-5">
        <FiInfo
          size={20}
          className="text-yellow-700 shrink-0"
          aria-hidden="true"
        />

        <p className="text-xs text-yellow-800 leading-relaxed">
          Submitting a transaction reference does not confirm successful
          payment. Your payment will be verified before your order is processed.
        </p>
      </div>
    </div>
  );
}

export default PaymentReferenceForm;
