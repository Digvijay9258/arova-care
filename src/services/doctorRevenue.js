import api from "../lib/api";

export const getDoctorPayments = async () => {
  const response = await api.get("/payments/doctor/");
  return response.data;
};

export const getDoctorEarnings = async () => {
  const response = await api.get("/payments/earnings/");
  return response.data;
};

export const getDoctorSettlements = async () => {
  const response = await api.get("/payments/settlements/");
  return response.data;
};