import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  Mail,
  MailOpen,
  MailPlus,
  Eye,
  Trash2,
  RefreshCw,
  ArrowLeft,
  Reply,
} from "lucide-react";

import {
  getMessages,
  getMessage,
  updateMessageStatus,
  deleteMessage,
} from "../../services/messageService";

import { getApiError } from "../../services/api";

import LoadingSpinner from "../common/LoadingSpinner";

// Check message status

function isRead(message) {
  return (
    message.is_read === true ||
    message.is_read === 1 ||
    message.is_read === "1"
  );
}

// Format message date

function formatDate(message) {
  const date =
    message.created_at ??
    message.createdAt;

  return date
    ? new Date(date).toLocaleString()
    : "—";
}

export default function AdminMessages() {
  // Messages data

  const [messages, setMessages] = useState([]);

  const [selectedMessage, setSelectedMessage] =
    useState(null);

  // Loading states

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [loaded, setLoaded] = useState(false);

  const [busy, setBusy] = useState(false);

  // Notifications

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  // Filters

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const requestId = useRef(0);

  const actionLock = useRef(false);

  // ====================================
  // LOAD MESSAGES
  // ====================================

  const loadMessages = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setRefreshing(true);
    setError("");

    try {
      const response = await getMessages();

      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        !response.success ||
        !Array.isArray(response.messages)
      ) {
        throw new Error("Invalid messages response");
      }

      setMessages(response.messages);
      setLoaded(true);

    } catch (err) {
      if (currentRequest !== requestId.current) {
        return;
      }

      if (
        [401, 403].includes(err.response?.status)
      ) {
        setMessages([]);
        setSelectedMessage(null);
        setLoaded(false);
      }

      setError(getApiError(err));

    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    loadMessages();

    return () => {
      requestId.current += 1;
    };
  }, [loadMessages]);

  // ====================================
  // STATISTICS
  // ====================================

  const totalMessages = messages.length;

  const readMessages = messages.filter(
    isRead
  ).length;

  const unreadMessages =
    totalMessages - readMessages;

  const stats = [
    {
      title: "Total Messages",
      value: totalMessages,
      icon: Mail,
    },
    {
      title: "Unread Messages",
      value: unreadMessages,
      icon: MailPlus,
    },
    {
      title: "Read Messages",
      value: readMessages,
      icon: MailOpen,
    },
  ];

  // ====================================
  // SEARCH AND FILTER
  // ====================================

  const filteredMessages = messages.filter(
    (message) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        message.name,
        message.email,
        message.subject,
        message.message,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query)
      );

      const matchesStatus =
        statusFilter === "all" ||
        (
          statusFilter === "read" &&
          isRead(message)
        ) ||
        (
          statusFilter === "unread" &&
          !isRead(message)
        );

      return matchesSearch && matchesStatus;
    }
  );

  // Update local message state

  function applyReadStatus(id, read) {
    setMessages((previous) =>
      previous.map((message) =>
        Number(message.id) === Number(id)
          ? {
              ...message,
              is_read: read ? 1 : 0,
            }
          : message
      )
    );

    setSelectedMessage((previous) =>
      previous &&
      Number(previous.id) === Number(id)
        ? {
            ...previous,
            is_read: read ? 1 : 0,
          }
        : previous
    );
  }

  // ====================================
  // OPEN MESSAGE
  // ====================================

  async function openMessage(message) {
    if (actionLock.current) return;

    actionLock.current = true;
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const response = await getMessage(message.id);

      if (!response.success || !response.message) {
        throw new Error("Invalid message response");
      }

      const details = response.message;

      setSelectedMessage(details);

      // Automatically mark message as read

      if (!isRead(details)) {
        const result = await updateMessageStatus(
          details.id,
          true
        );

        if (!result.success) {
          throw new Error(
            "Unable to mark message as read"
          );
        }

        applyReadStatus(details.id, true);
      }

    } catch (err) {
      setError(getApiError(err));

    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  // ====================================
  // CHANGE READ STATUS
  // ====================================

  async function toggleReadStatus(message) {
    if (actionLock.current) return;

    actionLock.current = true;
    setBusy(true);
    setError("");
    setSuccess("");

    const newStatus = !isRead(message);

    try {
      const response = await updateMessageStatus(
        message.id,
        newStatus
      );

      if (!response.success) {
        throw new Error("Unable to update message");
      }

      applyReadStatus(message.id, newStatus);

      setSuccess(
        newStatus
          ? "Message marked as read."
          : "Message marked as unread."
      );

    } catch (err) {
      setError(getApiError(err));

    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  // ====================================
  // DELETE MESSAGE
  // ====================================

  async function handleDelete(message) {
    if (actionLock.current) return;

    const confirmed = window.confirm(
      `Delete the message "${message.subject}"?`
    );

    if (!confirmed) return;

    actionLock.current = true;
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const response = await deleteMessage(
        message.id
      );

      if (!response.success) {
        throw new Error("Unable to delete message");
      }

      setMessages((previous) =>
        previous.filter(
          (item) => item.id !== message.id
        )
      );

      setSelectedMessage((previous) =>
        previous?.id === message.id
          ? null
          : previous
      );

      setSuccess(
        "Message deleted successfully."
      );

    } catch (err) {
      setError(getApiError(err));

    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  // ====================================
  // CLOSE MESSAGE
  // ====================================

  function closeMessage() {
    setSelectedMessage(null);
    setSuccess("");
    loadMessages();
  }

  // ====================================
  // LOADING STATE
  // ====================================

  if (loading) {
    return (
      <div className="text-center py-5">
        <LoadingSpinner />

        <p className="mt-3">
          Loading messages...
        </p>
      </div>
    );
  }

  return (
    <div>

      {/* Header */}

      <div className="admin-section-header">

        <div>
          <h1>Messages Management</h1>

          <p>
            Manage customer inquiries and feedback.
          </p>
        </div>

        {selectedMessage ? (

          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={closeMessage}
            disabled={busy}
          >
            <ArrowLeft size={17} />

            {" "}Back to Messages
          </button>

        ) : (

          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={loadMessages}
            disabled={refreshing || busy}
          >
            <RefreshCw size={16} />

            {" "}

            {refreshing
              ? "Updating..."
              : "Refresh"}
          </button>

        )}

      </div>

      {/* Notifications */}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      {/* Statistics */}

      <div className="admin-stats">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className="admin-stat-card"
              key={stat.title}
            >

              <div className="dashboard-stat-icon">
                <Icon size={24} />
              </div>

              <p>{stat.title}</p>

              <h2>
                {loaded ? stat.value : "—"}
              </h2>

            </div>
          );
        })}

      </div>

      {/* Message Details */}

      {selectedMessage ? (

        <div className="dashboard-panel">

          <div className="dashboard-panel-header">

            <h3>Message Details</h3>

            <span
              className={
                "admin-message-status " +
                (
                  isRead(selectedMessage)
                    ? "read"
                    : "unread"
                )
              }
            >
              {isRead(selectedMessage)
                ? "Read"
                : "Unread"}
            </span>

          </div>

          <div className="admin-message-sender">

            <div className="admin-message-avatar">

              {selectedMessage.name
                .charAt(0)
                .toUpperCase()}

            </div>

            <div>

              <h5>{selectedMessage.name}</h5>

              <p className="mb-1">
                {selectedMessage.email}
              </p>

              <small className="text-muted">
                {formatDate(selectedMessage)}
              </small>

            </div>

          </div>

          <div className="admin-message-content">

            <h4>{selectedMessage.subject}</h4>

            <p>{selectedMessage.message}</p>

          </div>

          <div className="admin-message-actions">

            <a
              className="btn btn-primary"
              href={
                `mailto:${encodeURIComponent(
                  selectedMessage.email
                )}?subject=${encodeURIComponent(
                  "Re: " + selectedMessage.subject
                )}`
              }
            >
              <Reply size={17} />

              {" "}Reply by Email
            </a>

            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() =>
                toggleReadStatus(selectedMessage)
              }
              disabled={busy}
            >

              <Mail size={17} />

              {" "}

              {isRead(selectedMessage)
                ? "Mark as Unread"
                : "Mark as Read"}

            </button>

            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={() =>
                handleDelete(selectedMessage)
              }
              disabled={busy}
            >
              <Trash2 size={17} />

              {" "}Delete Message
            </button>

          </div>

        </div>

      ) : (

        <div className="dashboard-panel">

          <div className="dashboard-panel-header">

            <h3>Customer Messages</h3>

            <small className="text-muted">
              {loaded
                ? `${unreadMessages} unread messages`
                : "Messages unavailable"}
            </small>

          </div>

          {/* Filters */}

          <div className="dashboard-filters">

            <input
              type="search"
              className="form-control"
              placeholder="Search messages..."
              aria-label="Search messages"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            <select
              className="form-select"
              value={statusFilter}
              aria-label="Filter messages"
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
            >

              <option value="all">
                All Messages
              </option>

              <option value="unread">
                Unread
              </option>

              <option value="read">
                Read
              </option>

            </select>

          </div>

          {!loaded ? (

            <div className="text-center py-5">

              <h5>Messages unavailable</h5>

              <button
                type="button"
                className="btn btn-primary mt-3"
                onClick={loadMessages}
                disabled={refreshing}
              >
                Try Again
              </button>

            </div>

          ) : filteredMessages.length === 0 ? (

            <div className="text-center py-5">

              <Mail
                size={50}
                className="text-success mb-3"
              />

              <h5>No messages found</h5>

              <p className="text-muted">
                No messages match your current filters.
              </p>

              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
              >
                Clear Filters
              </button>

            </div>

          ) : (

            <>

              <p className="text-muted small">

                Showing {filteredMessages.length} of{" "}
                {messages.length} messages

              </p>

              <div className="table-responsive">

                <table className="table admin-table align-middle">

                  <thead>

                    <tr>
                      <th>Sender</th>
                      <th>Subject</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>

                  </thead>

                  <tbody>

                    {filteredMessages.map((message) => (

                      <tr
                        key={message.id}
                        className={
                          !isRead(message)
                            ? "admin-unread-row"
                            : ""
                        }
                      >

                        <td>

                          <div className="admin-message-cell">

                            <div className="admin-message-icon">

                              {isRead(message)
                                ? <MailOpen size={20} />
                                : <Mail size={20} />}

                            </div>

                            <div>

                              <strong>
                                {message.name}
                              </strong>

                              <small className="d-block text-muted">
                                {message.email}
                              </small>

                            </div>

                          </div>

                        </td>

                        <td>

                          <div className="admin-message-subject">

                            <strong>
                              {message.subject}
                            </strong>

                            <small className="d-block text-muted">

                              {message.message.length > 50
                                ? message.message.slice(0, 50) + "..."
                                : message.message}

                            </small>

                          </div>

                        </td>

                        <td>
                          {formatDate(message)}
                        </td>

                        <td>

                          <span
                            className={
                              "admin-message-status " +
                              (
                                isRead(message)
                                  ? "read"
                                  : "unread"
                              )
                            }
                          >

                            {isRead(message)
                              ? "Read"
                              : "Unread"}

                          </span>

                        </td>

                        <td>

                          <div className="admin-table-actions">

                            <button
                              type="button"
                              className="btn btn-outline-primary btn-sm"
                              onClick={() =>
                                openMessage(message)
                              }
                              disabled={busy || refreshing}
                              aria-label="View message"
                              title="View Message"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() =>
                                handleDelete(message)
                              }
                              disabled={busy || refreshing}
                              aria-label="Delete message"
                              title="Delete Message"
                            >
                              <Trash2 size={16} />
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </>

          )}

        </div>

      )}

    </div>
  );
}