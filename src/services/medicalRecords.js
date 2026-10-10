import api from "../lib/api";

export const getMedicalRecords = async () => {
  const response = await api.get("/medical-records/");
  return response.data;
};

export const getMedicalRecord = async (recordId) => {
  const response = await api.get(`/medical-records/${recordId}/`);
  return response.data;
};

export const createMedicalRecord = async (data) => {
  const response = await api.post("/medical-records/", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const updateMedicalRecord = async (recordId, data) => {
  const response = await api.patch(
    `/medical-records/${recordId}/`,
    data,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return response.data;
};

export const deleteMedicalRecord = async (recordId) => {
  const response = await api.delete(
    `/medical-records/${recordId}/`,
  );

  return response.data;
};