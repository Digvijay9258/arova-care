import api from "../lib/api";

export const getDoctorVerificationDocuments = async () => {
  const response = await api.get(
    "/doctors/verification-documents/",
  );

  return response.data;
};

export const uploadDoctorVerificationDocument = async ({
  documentType,
  file,
}) => {
  const formData = new FormData();

  formData.append("document_type", documentType);
  formData.append("file", file);

  const response = await api.post(
    "/doctors/verification-documents/",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return response.data;
};

export const resubmitDoctorVerificationDocument = async ({
  documentId,
  file,
}) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.patch(
    `/doctors/verification-documents/${documentId}/`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return response.data;
};