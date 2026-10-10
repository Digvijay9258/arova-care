import api from "../lib/api";

/**
 * Normalize common Django REST Framework list responses.
 * Supports both paginated and ordinary list responses.
 */
export function getListData(response) {
  const data = response?.data;

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
}

/**
 * Admin user management
 */
export async function getAdminUsers(params = {}) {
  const response = await api.get("/admin/users/", {
    params,
  });

  return response.data;
}

export async function getAdminUser(userId) {
  const response = await api.get(
    `/admin/users/${encodeURIComponent(userId)}/`,
  );

  return response.data;
}

export async function updateAdminUserStatus(userId, payload) {
  const response = await api.post(
    `/admin/users/${encodeURIComponent(userId)}/status/`,
    payload,
  );

  return response.data;
}

/**
 * Admin security monitoring
 */
export async function getAdminSecurityOverview() {
  const response = await api.get(
    "/admin/security/overview/",
  );

  return response.data;
}

export async function getAdminSecuritySessions(params = {}) {
  const response = await api.get(
    "/admin/security/sessions/",
    { params },
  );

  return response.data;
}

export async function getAdminSecurityAlerts(params = {}) {
  const response = await api.get(
    "/admin/security/alerts/",
    { params },
  );

  return response.data;
}

export async function getAdminAuditLogs(params = {}) {
  const response = await api.get(
    "/admin/security/audit-logs/",
    { params },
  );

  return response.data;
}

/** Admin settlement queue and account status actions */
export async function getAdminSettlements(params = {}) {
  const response = await api.get("/payments/admin/settlements/", { params });
  return response.data;
}

export async function updateAdminSettlementStatus(settlementId, status) {
  const response = await api.patch(
    `/payments/admin/settlements/${encodeURIComponent(settlementId)}/status/`,
    { status },
  );
  return response.data;
}
