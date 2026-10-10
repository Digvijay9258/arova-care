import api from "../lib/api";

export const getPatientConsultations = async () => {
  const response = await api.get("/consultations/patient/");
  return response.data;
};

export const getPatientConsultation = async (consultationId) => {
  const response = await api.get(
    `/consultations/patient/${consultationId}/`,
  );
  return response.data;
};