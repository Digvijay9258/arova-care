import api from "../lib/api";

export const getAdminVerificationDocuments = async ({
  status,
  search,
} = {}) => {
  const params = {};

  if (status && status !== "ALL") {
    params.status = status;
  }

  if (search?.trim()) {
    params.search = search.trim();
  }

  const response = await api.get(
    "/doctors/admin/verification-documents/",
    {
      params,
    },
  );

  return response.data;
};

export const reviewDoctorVerificationDocument = async ({
  documentId,
  status,
  rejectionReason = "",
}) => {
  const response = await api.patch(
    `/doctors/admin/verification-documents/${documentId}/review/`,
    {
      status,
      rejection_reason: rejectionReason,
    },
  );

  return response.data;
};