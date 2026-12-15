import { QRCodeSVG } from "qrcode.react";
import { FiSmartphone, FiShield } from "react-icons/fi";

import { generateUPILink } from "../../utils/generateUPILink";
import { PAYMENT_CONFIG } from "../../config/paymentConfig";

function PaymentQRCode({ amountPaise, orderId, productName }) {
  let upiLink;

  try {
    upiLink = generateUPILink({
      amountPaise,
      orderId,
      productName,
    });
  } catch (error) {
    return (
      <div
        role="alert"
        className="bg-red-50 border border-red-200 p-4 text-red-600 text-sm"
      >
        {error.message}
      </div>
    );
  }

  const formattedAmount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amountPaise / 100);

  return (
    <div className="border border-gray-200 rounded-xl bg-white p-6">
      {/* Heading */}
      <div className="text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          UPI Payment
        </p>

        <h2 className="text-2xl font-semibold mt-3">Scan & Pay</h2>

        <p className="text-3xl font-bold mt-3">{formattedAmount}</p>
      </div>

      {/* QR Code */}
      <div className="flex justify-center my-6">
        <div className="border border-gray-200 rounded-xl dark:bg-[#fff] p-3">
          <QRCodeSVG
            value={upiLink}
            size={224}
            level="M"
            marginSize={4}
            bgColor="#ffffff"
            fgColor="#000000"
            title="Scan to pay using UPI"
            className="max-w-full h-auto"
          />
        </div>
      </div>

      {/* Receiver Details */}
      <div className="text-center">
        <p className="font-medium">Pay to {PAYMENT_CONFIG.upiName}</p>

        <p className="text-sm text-gray-500 mt-1 break-all">
          {PAYMENT_CONFIG.upiId}
        </p>

        <p className="text-xs text-gray-500 mt-4">
          Google Pay • PhonePe • Paytm • BHIM
        </p>
      </div>

      {/* Order Information */}
      <div className="border-t border-gray-200 mt-6 pt-5 space-y-3">
        <div className="flex justify-between gap-4 text-sm">
          <span className="text-gray-500">Order ID</span>
          <span className="font-medium break-all">{orderId}</span>
        </div>

        <div className="flex justify-between gap-4 text-sm">
          <span className="text-gray-500">Product</span>
          <span className="font-medium text-right">{productName}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Amount</span>
          <span className="font-semibold">{formattedAmount}</span>
        </div>
      </div>

      {/* Open UPI App */}
      <a
        href={upiLink}
        className="flex items-center justify-center gap-3 w-full bg-black text-white py-3 mt-6 rounded-lg hover:bg-gray-800 transition-colors"
      >
        <FiSmartphone size={18} aria-hidden="true" />
        Open UPI App
      </a>

      {/* Payment Information */}
      <div className="flex items-start gap-3 bg-gray-100 p-4 rounded-lg mt-5">
        <FiShield
          size={22}
          className="shrink-0 text-gray-600"
          aria-hidden="true"
        />

        <p className="text-xs text-gray-600 leading-relaxed">
          Verify the receiver name and payment amount before completing your
          payment. Your order will be processed after payment verification.
        </p>
      </div>
    </div>
  );
}

export default PaymentQRCode;
