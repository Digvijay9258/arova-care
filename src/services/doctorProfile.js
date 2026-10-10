import api from "../lib/api";

export const getDoctorProfile = async () => {
  const response = await api.get("/doctors/profile/");
  return response.data;
};

export const updateDoctorProfile = async (data) => {
  const response = await api.patch("/doctors/profile/", data);
  return response.data;
};