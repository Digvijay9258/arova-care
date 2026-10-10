import api from "../lib/api";

export const getPatientConversations = async () => {
  const response = await api.get("/chat/conversations/");
  return response.data;
};

export const createPatientConversation = async ({
  doctor,
  appointment,
}) => {
  const payload = {
    doctor,
  };

  if (appointment) {
    payload.appointment = appointment;
  }

  const response = await api.post(
    "/chat/conversations/",
    payload,
  );

  return response.data;
};

export const getConversationMessages = async (
  conversationId,
) => {
  const response = await api.get(
    `/chat/conversations/${conversationId}/messages/`,
  );

  return response.data;
};

export const sendConversationMessage = async (
  conversationId,
  content,
) => {
  const response = await api.post(
    `/chat/conversations/${conversationId}/messages/`,
    {
      content,
    },
  );

  return response.data;
};

export const markMessageAsRead = async (messageId) => {
  const response = await api.patch(
    `/chat/messages/${messageId}/read/`,
  );

  return response.data;
};