import api from "../lib/api";

export const getPatientProfile = async () => {
  const response = await api.get("/patients/profile/");

  return response.data;
};

export const updatePatientProfile = async (data) => {
  const response = await api.patch("/patients/profile/", data);

  return response.data;
};

export const getPatientTimeline = async () => {
  const response = await api.get("/patients/timeline/");

  return response.data;
};