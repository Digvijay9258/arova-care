import api from "../lib/api";

export const getPatientAppointments = async () => {
  const response = await api.get("/appointments/");
  return response.data;
};

export const createPatientAppointment = async (data) => {
  const response = await api.post("/appointments/", data);
  return response.data;
};

export const cancelPatientAppointment = async (appointmentId) => {
  const response = await api.patch(
    `/appointments/${appointmentId}/cancel/`,
  );
  return response.data;
};