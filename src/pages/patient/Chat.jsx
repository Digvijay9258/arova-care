import {
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link } from "react-router-dom";

import {
  CheckCheck,
  ChevronRight,
  Clock3,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  getConversationMessages,
  getPatientConversations,
  markMessageAsRead,
  sendConversationMessage,
} from "../../services/chat";

function PatientChat() {
  const { user } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] =
    useState(null);

  const [messages, setMessages] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState("");

  const [loadingConversations, setLoadingConversations] =
    useState(true);
  const [loadingMessages, setLoadingMessages] =
    useState(false);

  const [sendingMessage, setSendingMessage] =
    useState(false);

  const [error, setError] = useState("");

  const loadConversations = useCallback(async () => {
    setLoadingConversations(true);
    setError("");

    try {
      const data = await getPatientConversations();

      const conversationList = Array.isArray(data)
        ? data
        : data?.results || [];

      setConversations(conversationList);

      if (
        conversationList.length > 0 &&
        !conversationList.some(
          (conversation) =>
            conversation.id === selectedConversationId,
        )
      ) {
        setSelectedConversationId(
          conversationList[0].id,
        );
      }

      if (conversationList.length === 0) {
        setSelectedConversationId(null);
        setMessages([]);
      }
    } catch (requestError) {
      setError(
        requestError?.response?.data?.detail ||
          "Unable to load your conversations right now.",
      );
    } finally {
      setLoadingConversations(false);
    }
  }, [selectedConversationId]);

  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    setLoadingMessages(true);
    setError("");

    try {
      const data =
        await getConversationMessages(conversationId);

      setMessages(
        Array.isArray(data)
          ? data
          : data?.results || [],
      );
    } catch (requestError) {
      setMessages([]);

      setError(
        requestError?.response?.data?.detail ||
          "Unable to load messages for this conversation.",
      );
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (selectedConversationId) {
      loadMessages(selectedConversationId);
    }
  }, [loadMessages, selectedConversationId]);

  const filteredConversations = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return conversations.filter((conversation) => {
      const doctorName =
        conversation.doctor_email || "";

      const lastMessage =
        conversation.last_message?.content || "";

      return (
        !search ||
        doctorName.toLowerCase().includes(search) ||
        lastMessage.toLowerCase().includes(search)
      );
    });
  }, [conversations, searchTerm]);

  const selectedConversation = useMemo(
    () =>
      conversations.find(
        (conversation) =>
          conversation.id === selectedConversationId,
      ) || null,
    [conversations, selectedConversationId],
  );

  const handleSelectConversation = async (
    conversation,
  ) => {
    setSelectedConversationId(conversation.id);

    if (conversation.unread_count > 0) {
      setConversations((current) =>
        current.map((item) =>
          item.id === conversation.id
            ? {
                ...item,
                unread_count: 0,
              }
            : item,
        ),
      );
    }
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();

    const content = message.trim();

    if (!content || !selectedConversationId) {
      return;
    }

    setSendingMessage(true);
    setError("");

    try {
      const createdMessage =
        await sendConversationMessage(
          selectedConversationId,
          content,
        );

      setMessages((current) => [
        ...current,
        createdMessage,
      ]);

      setMessage("");

      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === selectedConversationId
            ? {
                ...conversation,
                updated_at:
                  createdMessage.created_at ||
                  conversation.updated_at,
                last_message: {
                  id: createdMessage.id,
                  sender: createdMessage.sender,
                  sender_email:
                    createdMessage.sender_email,
                  content: createdMessage.content,
                  is_read: createdMessage.is_read,
                  created_at:
                    createdMessage.created_at,
                },
              }
            : conversation,
        ),
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.detail ||
          "Unable to send your message.",
      );
    } finally {
      setSendingMessage(false);
    }
  };

  const handleMarkMessageRead = async (messageItem) => {
    if (
      messageItem.is_read ||
      messageItem.sender === user?.id
    ) {
      return;
    }

    try {
      const updatedMessage =
        await markMessageAsRead(messageItem.id);

      setMessages((current) =>
        current.map((item) =>
          item.id === messageItem.id
            ? {
                ...item,
                ...updatedMessage,
                is_read: true,
              }
            : item,
        ),
      );
    } catch {
      // Keep the conversation usable if marking read fails.
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-600">
            Patient portal
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Messages
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Communicate with your healthcare team through your
            secure ArovaCare conversations.
          </p>
        </div>

        <Link
          to="/patient/doctors"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <Stethoscope size={17} />
          Find a doctor
        </Link>
      </section>

      {/* Error */}
      {error && (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={loadConversations}
              className="inline-flex w-fit items-center justify-center rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
            >
              Retry
            </button>
          </div>
        </section>
      )}

      {/* Privacy notice */}
      <section className="overflow-hidden rounded-2xl border border-teal-100 bg-teal-50">
        <div className="flex gap-4 p-5 sm:p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              Keep healthcare conversations private
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
              Messages may contain sensitive healthcare information.
              Use ArovaCare&apos;s secure messaging workflow and avoid
              sharing your healthcare information through unsecured
              channels.
            </p>
          </div>
        </div>
      </section>

      {/* Chat workspace */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid min-h-155 lg:grid-cols-3">
          {/* Conversations */}
          <aside className="border-b border-slate-200 lg:col-span-1 lg:border-b-0 lg:border-r">
            <div className="border-b border-slate-100 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-slate-950">
                    Conversations
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Your healthcare messages
                  </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                  <MessageCircle size={17} />
                </div>
              </div>

              <div className="relative mt-4">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(event.target.value)
                  }
                  placeholder="Search conversations"
                  aria-label="Search conversations"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
                />
              </div>
            </div>

            <div className="p-3">
              {loadingConversations ? (
                <ConversationSkeleton />
              ) : filteredConversations.length === 0 ? (
                <EmptyConversations
                  searchTerm={searchTerm}
                />
              ) : (
                <div className="space-y-1">
                  {filteredConversations.map(
                    (conversation) => (
                      <ConversationItem
                        key={conversation.id}
                        conversation={conversation}
                        active={
                          conversation.id ===
                          selectedConversationId
                        }
                        onClick={() =>
                          handleSelectConversation(
                            conversation,
                          )
                        }
                      />
                    ),
                  )}
                </div>
              )}
            </div>
          </aside>

          {/* Conversation area */}
          <div className="flex min-h-155 flex-col lg:col-span-2">
            <ConversationHeader
              conversation={selectedConversation}
            />

            <div className="flex-1 overflow-y-auto border-b border-slate-100 bg-slate-50/50 p-5 sm:p-6">
              {!selectedConversationId ? (
                <EmptyChatState />
              ) : loadingMessages ? (
                <MessageSkeleton />
              ) : messages.length === 0 ? (
                <EmptyMessages />
              ) : (
                <div className="space-y-4">
                  {messages.map((messageItem) => (
                    <MessageBubble
                      key={messageItem.id}
                      message={messageItem}
                      isOwn={
                        messageItem.sender ===
                        user?.id
                      }
                      onRead={
                        handleMarkMessageRead
                      }
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Message composer */}
            <div className="border-t border-slate-100 bg-white p-4">
              <form
                onSubmit={handleSendMessage}
                className="flex items-end gap-3"
              >
                <textarea
                  value={message}
                  onChange={(event) =>
                    setMessage(event.target.value)
                  }
                  placeholder={
                    selectedConversation
                      ? "Write a secure message..."
                      : "Select a conversation to send a message"
                  }
                  disabled={
                    !selectedConversationId ||
                    sendingMessage
                  }
                  rows={2}
                  aria-label="Message"
                  className="min-h-11 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-5 text-slate-700 outline-none placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 disabled:cursor-not-allowed disabled:opacity-70"
                />

                <button
                  type="submit"
                  disabled={
                    !selectedConversationId ||
                    !message.trim() ||
                    sendingMessage
                  }
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Send message"
                >
                  <Send size={17} />
                </button>
              </form>

              <p className="mt-2 text-[11px] text-slate-400">
                Secure healthcare messaging is for appropriate
                communication with your healthcare team.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Guidance */}
      <section className="grid gap-6 lg:grid-cols-2">
        <InformationCard
          icon={MessageCircle}
          title="Using secure messages"
          description="Use conversations for appropriate communication with your healthcare team."
        >
          <InformationItem>
            Keep messages relevant to your healthcare conversation
          </InformationItem>

          <InformationItem>
            Do not share your account password or authentication codes
          </InformationItem>

          <InformationItem>
            Avoid sending sensitive information through external
            messaging platforms
          </InformationItem>

          <InformationItem>
            Keep communication respectful and focused on your care
          </InformationItem>
        </InformationCard>

        <InformationCard
          icon={ShieldCheck}
          title="Important safety information"
          description="Secure messaging is not a replacement for emergency medical services."
        >
          <InformationItem>
            Do not use messaging for an immediate medical emergency
          </InformationItem>

          <InformationItem>
            Contact appropriate emergency medical services when urgent
            assistance is required
          </InformationItem>

          <InformationItem>
            Follow your healthcare professional&apos;s instructions for
            urgent concerns
          </InformationItem>

          <InformationItem>
            Keep your account secure when accessing messages on shared
            devices
          </InformationItem>
        </InformationCard>
      </section>

      {/* Related pages */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="divide-y divide-slate-100">
          <NavigationRow
            icon={Stethoscope}
            title="Find a doctor"
            description="Explore healthcare professionals available through ArovaCare"
            href="/patient/doctors"
          />

          <NavigationRow
            icon={MessageCircle}
            title="Consultations"
            description="Review your consultation history"
            href="/patient/consultations"
          />

          <NavigationRow
            icon={ShieldCheck}
            title="Security settings"
            description="Manage account security and healthcare access"
            href="/patient/settings"
          />
        </div>
      </section>
    </div>
  );
}

function ConversationHeader({ conversation }) {
  if (!conversation) {
    return (
      <div className="flex items-center gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
          <UserRound size={18} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">
            No conversation selected
          </p>

          <p className="mt-0.5 text-xs text-slate-500">
            Select a healthcare conversation to view messages.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
        <Stethoscope size={18} />
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-900">
          {conversation.doctor_email ||
            "Healthcare professional"}
        </p>

        <p className="mt-0.5 text-xs text-slate-500">
          Secure healthcare conversation
        </p>
      </div>
    </div>
  );
}

function EmptyConversations({ searchTerm }) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-8 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
        <MessageCircle size={20} />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-800">
        {searchTerm
          ? "No matching conversations"
          : "No conversations yet"}
      </h3>

      <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
        {searchTerm
          ? "Try another search term."
          : "Your conversations with healthcare professionals will appear here when available."}
      </p>
    </div>
  );
}

function EmptyChatState() {
  return (
    <div className="flex h-full min-h-80 items-center justify-center">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
          <MessageCircle
            size={28}
            strokeWidth={1.7}
          />
        </div>

        <h3 className="mt-5 text-base font-semibold text-slate-900">
          No conversation selected
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Select an existing conversation from the left panel to
          review messages and continue communicating with your
          healthcare team.
        </p>

        <div className="mt-5 flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs text-slate-500 shadow-sm">
          <CheckCheck
            size={14}
            className="text-teal-600"
          />
          Secure healthcare messaging
        </div>
      </div>
    </div>
  );
}

function EmptyMessages() {
  return (
    <div className="flex h-full min-h-80 items-center justify-center">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
          <MessageCircle size={25} />
        </div>

        <h3 className="mt-5 text-base font-semibold text-slate-900">
          No messages yet
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          This conversation does not contain any messages yet.
          You can start the conversation using the message box
          below.
        </p>
      </div>
    </div>
  );
}

function ConversationItem({
  conversation,
  active,
  onClick,
}) {
  const lastMessage =
    conversation.last_message?.content ||
    "No messages yet";

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex w-full items-center gap-3 rounded-xl p-3 text-left transition",
        active
          ? "bg-teal-50"
          : "hover:bg-slate-50",
      ].join(" ")}
    >
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
        <Stethoscope size={17} />

        {conversation.unread_count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-teal-600 px-1 text-[10px] font-bold text-white">
            {conversation.unread_count > 9
              ? "9+"
              : conversation.unread_count}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-slate-800">
            {conversation.doctor_email ||
              "Healthcare professional"}
          </p>

          <span className="shrink-0 text-[10px] text-slate-400">
            {formatDate(
              conversation.last_message?.created_at ||
                conversation.updated_at,
            )}
          </span>
        </div>

        <p
          className={[
            "mt-1 truncate text-[11px]",
            conversation.unread_count > 0
              ? "font-semibold text-slate-600"
              : "text-slate-400",
          ].join(" ")}
        >
          {lastMessage}
        </p>
      </div>
    </button>
  );
}

function MessageBubble({
  message,
  isOwn,
  onRead,
}) {
  useEffect(() => {
    if (!isOwn && !message.is_read) {
      onRead(message);
    }
  }, [isOwn, message, onRead]);

  return (
    <div
      className={[
        "flex",
        isOwn ? "justify-end" : "justify-start",
      ].join(" ")}
    >
      <div
        className={[
          "max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[70%]",
          isOwn
            ? "rounded-br-md bg-teal-600 text-white"
            : "rounded-bl-md border border-slate-200 bg-white text-slate-800 shadow-sm",
        ].join(" ")}
      >
        {!isOwn && (
          <p className="mb-1 text-[11px] font-semibold text-teal-700">
            {message.sender_email ||
              "Healthcare professional"}
          </p>
        )}

        <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6">
          {message.content}
        </p>

        <div
          className={[
            "mt-2 flex items-center justify-end gap-1 text-[10px]",
            isOwn
              ? "text-teal-100"
              : "text-slate-400",
          ].join(" ")}
        >
          <Clock3 size={11} />

          {formatDate(message.created_at)}

          {isOwn && message.is_read && (
            <CheckCheck size={12} />
          )}
        </div>
      </div>
    </div>
  );
}

function ConversationSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-xl p-3"
        >
          <div className="flex gap-3">
            <div className="h-10 w-10 rounded-xl bg-slate-100" />

            <div className="flex-1 space-y-2">
              <div className="h-3 w-32 rounded bg-slate-100" />
              <div className="h-3 w-full rounded bg-slate-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function MessageSkeleton() {
  return (
    <div className="flex min-h-80 flex-col justify-end gap-4">
      <div className="h-16 w-2/3 animate-pulse rounded-2xl bg-slate-100" />

      <div className="ml-auto h-14 w-1/2 animate-pulse rounded-2xl bg-teal-100" />

      <div className="h-20 w-3/5 animate-pulse rounded-2xl bg-slate-100" />
    </div>
  );
}

function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function InformationCard({
  icon,
  title,
  description,
  children,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
          {createElement(icon, {
            size: 19,
          })}
        </div>

        <div>
          <h2 className="font-semibold text-slate-950">
            {title}
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {children}
      </div>
    </section>
  );
}

function InformationItem({ children }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3">
      <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />

      <p className="text-sm leading-6 text-slate-600">
        {children}
      </p>
    </div>
  );
}

function NavigationRow({
  icon,
  title,
  description,
  href,
}) {
  return (
    <Link
      to={href}
      className="group flex items-center gap-4 px-6 py-4 transition hover:bg-slate-50"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500 transition group-hover:bg-teal-50 group-hover:text-teal-600">
        {createElement(icon, {
          size: 18,
        })}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800">
          {title}
        </p>

        <p className="mt-0.5 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <ChevronRight
        size={17}
        className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
      />
    </Link>
  );
}

export default PatientChat;