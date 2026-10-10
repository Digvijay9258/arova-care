import api from "../lib/api";

export const getDoctorAppointments = async () => {
  const response = await api.get("/appointments/doctor/");
  return response.data;
};

export const updateDoctorAppointmentStatus = async (
  appointmentId,
  status,
) => {
  const response = await api.patch(
    `/appointments/doctor/${appointmentId}/status/`,
    {
      status,
    },
  );

  return response.data;
};