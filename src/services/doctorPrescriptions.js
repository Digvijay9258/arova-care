import api from "../lib/api";

export const getDoctorPrescriptions = async () => {
  const response = await api.get("/prescriptions/doctor/");
  return response.data;
};

export const getDoctorPrescription = async (prescriptionId) => {
  const response = await api.get(
    `/prescriptions/doctor/${prescriptionId}/`,
  );

  return response.data;
};