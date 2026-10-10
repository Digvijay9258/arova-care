import api from "../lib/api";

export const getPatientPrescriptions = async () => {
  const response = await api.get("/prescriptions/patient/");
  return response.data;
};

export const getPatientPrescription = async (prescriptionId) => {
  const response = await api.get(
    `/prescriptions/patient/${prescriptionId}/`,
  );
  return response.data;
};