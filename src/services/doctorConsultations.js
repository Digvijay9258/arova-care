import api from "../lib/api";

export const getDoctorConsultations = async () => {
  const response = await api.get("/consultations/doctor/");
  return response.data;
};

export const getDoctorConsultation = async (consultationId) => {
  const response = await api.get(
    `/consultations/doctor/${consultationId}/`,
  );

  return response.data;
};