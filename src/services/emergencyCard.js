import api from "../lib/api";

export const getEmergencyCard = async () => {
  const response = await api.get("/emergency-card/");
  return response.data;
};

export const updateEmergencyCard = async (data) => {
  const response = await api.patch("/emergency-card/", data);
  return response.data;
};

export const getEmergencyCardQr = async () => {
  const response = await api.get("/emergency-card/qr/", {
    responseType: "blob",
  });

  return response.data;
};