import api from "../lib/api";

export const getPatientPayments = async () => {
  const response = await api.get("/payments/");
  return response.data;
};

export const getPatientPayment = async (paymentId) => {
  const response = await api.get(`/payments/${paymentId}/`);
  return response.data;
};

export const createRazorpayOrder = async ({
  appointment,
  amount,
  currency = "INR",
}) => {
  const response = await api.post(
    "/payments/razorpay/order/",
    {
      appointment,
      amount,
      currency,
    },
  );

  return response.data;
};

export const verifyRazorpayPayment = async ({
  paymentId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  const response = await api.post(
    "/payments/razorpay/verify/",
    {
      payment_id: paymentId,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature,
    },
  );

  return response.data;
};
