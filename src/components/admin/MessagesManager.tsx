"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  RefreshCw,
  Trash2,
} from "lucide-react";

interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

type ReadFilter = "all" | "unread" | "read";

const PAGE_LIMIT = 10;

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessagesManager() {
  const router = useRouter();

  const [items, setItems] = useState<ContactMessageRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [filter, setFilter] = useState<ReadFilter>("all");

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] =
    useState<ContactMessageRecord | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<ContactMessageRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const redirectToLogin = useCallback(() => {
    router.push("/admin/login?next=/admin/messages");
    router.refresh();
  }, [router]);

  const loadMessages = useCallback(
    async (targetPage: number, targetFilter: ReadFilter) => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: String(PAGE_LIMIT),
        });
        if (targetFilter === "read") params.set("isRead", "true");
        if (targetFilter === "unread") params.set("isRead", "false");

        const response = await fetch(
          `/api/admin/messages?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        if (response.status === 401) {
          redirectToLogin();
          return;
        }

        const payload = (await response.json().catch(() => null)) as {
          items?: ContactMessageRecord[];
          total?: number;
          page?: number;
          totalPages?: number;
          error?: string;
        } | null;

        if (!response.ok || !Array.isArray(payload?.items)) {
          setLoadError(payload?.error ?? "Unable to load contact messages.");
          return;
        }

        setItems(payload.items);
        setTotal(payload.total ?? 0);
        setPage(payload.page ?? targetPage);
        setTotalPages(payload.totalPages ?? 0);

        setSelectedId((prevSelected) => {
          if (
            prevSelected &&
            payload.items!.some((m) => m.id === prevSelected)
          ) {
            return prevSelected;
          }
          return payload.items![0]?.id ?? null;
        });
      } catch {
        setLoadError(
          "Network error while loading messages. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [redirectToLogin]
  );

  useEffect(() => {
    void loadMessages(page, filter);
  }, [loadMessages, page, filter]);

  useEffect(() => {
    if (!selectedId) {
      setSelectedMessage(null);
      return;
    }

    const fromList = items.find((m) => m.id === selectedId) ?? null;
    if (fromList) {
      setSelectedMessage(fromList);
    }

    let cancelled = false;
    const fetchDetail = async () => {
      setIsLoadingDetail(true);
      try {
        const response = await fetch(`/api/admin/messages/${selectedId}`, {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401) {
          redirectToLogin();
          return;
        }

        const payload = (await response.json().catch(() => null)) as {
          message?: ContactMessageRecord;
        } | null;

        if (!cancelled && response.ok && payload?.message) {
          setSelectedMessage(payload.message);
        }
      } catch {
        // Keep list fallback if detail refresh fails transiently
      } finally {
        if (!cancelled) setIsLoadingDetail(false);
      }
    };

    void fetchDetail();
    return () => {
      cancelled = true;
    };
  }, [selectedId, items, redirectToLogin]);

  useEffect(() => {
    if (!deleteTarget) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        setDeleteTarget(null);
        setDeleteError(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteTarget, isDeleting]);

  const handleFilterChange = (nextFilter: ReadFilter) => {
    if (nextFilter === filter) return;
    setFilter(nextFilter);
    setPage(1);
    setSelectedId(null);
    setBannerSuccess(null);
    setActionError(null);
  };

  const handleToggleRead = async (msg: ContactMessageRecord) => {
    if (updatingId) return;

    setUpdatingId(msg.id);
    setActionError(null);
    setBannerSuccess(null);

    try {
      const response = await fetch(`/api/admin/messages/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: !msg.isRead }),
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        message?: ContactMessageRecord;
        error?: string;
      } | null;

      if (!response.ok || !payload?.message) {
        setActionError(payload?.error ?? "Unable to update message status.");
        return;
      }

      const updated = payload.message;
      setSelectedMessage(updated);
      setBannerSuccess(
        updated.isRead ? "Message marked as read." : "Message marked as unread."
      );
      await loadMessages(page, filter);
      router.refresh();
    } catch {
      setActionError("Network error while updating message status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);
    setDeleteError(null);
    setActionError(null);
    setBannerSuccess(null);

    try {
      const response = await fetch(`/api/admin/messages/${deleteTarget.id}`, {
        method: "DELETE",
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!response.ok) {
        setDeleteError(payload?.error ?? "Unable to delete message.");
        return;
      }

      const deletedSubject = deleteTarget.subject;
      if (selectedId === deleteTarget.id) {
        setSelectedId(null);
        setSelectedMessage(null);
      }
      setDeleteTarget(null);
      setBannerSuccess(`Message "${deletedSubject}" deleted.`);

      const nextPage = items.length === 1 && page > 1 ? page - 1 : page;
      setPage(nextPage);
      await loadMessages(nextPage, filter);
      router.refresh();
    } catch {
      setDeleteError("Network error while deleting message. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            Messages
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Review contact form submissions, manage read status, and clean up
            resolved inquiries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadMessages(page, filter)}
          disabled={isLoading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>

      {/* Filters & Count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter messages by read status"
          className="inline-flex rounded-xl border border-white/[0.08] bg-[#0d1017] p-1"
        >
          {(
            [
              { key: "all", label: "All" },
              { key: "unread", label: "Unread" },
              { key: "read", label: "Read" },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active}
                onClick={() => handleFilterChange(tab.key)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  active
                    ? "bg-teal-400/15 text-teal-300"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="font-mono text-xs text-slate-400">
          {total} {total === 1 ? "message" : "messages"}
        </p>
      </div>

      {/* Banners */}
      {bannerSuccess && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-xl border border-teal-400/35 bg-teal-500/10 px-4 py-3 text-sm text-teal-200"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{bannerSuccess}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Main Content */}
      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-6"
        >
          <div className="flex items-center gap-3 text-sm text-slate-300">
            <Loader2
              className="h-4 w-4 animate-spin text-teal-400"
              aria-hidden="true"
            />
            <span>Loading inbox messages...</span>
          </div>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3 text-sm text-rose-200">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-white">
                  Failed to load messages
                </p>
                <p className="mt-1 text-xs text-rose-200/90">{loadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadMessages(page, filter)}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white hover:border-teal-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0d1017] p-10 text-center">
          <Inbox
            className="mx-auto h-8 w-8 text-slate-500"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-base font-semibold text-white">
            No messages found
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {filter === "all"
              ? "Contact form submissions will appear here."
              : `No ${filter} messages in your inbox.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Message List */}
          <div className="space-y-3 lg:col-span-5">
            <div className="space-y-2.5">
              {items.map((msg) => {
                const isSelected = msg.id === selectedId;
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => setSelectedId(msg.id)}
                    aria-pressed={isSelected}
                    className={`w-full rounded-2xl border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                      isSelected
                        ? "border-teal-400/40 bg-teal-400/10"
                        : "border-white/[0.08] bg-[#0d1017] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        {!msg.isRead && (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full bg-teal-400"
                            aria-label="Unread"
                          />
                        )}
                        <p className="truncate text-sm font-semibold text-white">
                          {msg.name}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] ${
                          msg.isRead
                            ? "border border-white/10 bg-white/[0.03] text-slate-400"
                            : "border border-teal-400/30 bg-teal-400/15 text-teal-300"
                        }`}
                      >
                        {msg.isRead ? "Read" : "Unread"}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-xs font-medium text-slate-200">
                      {msg.subject}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                      {msg.message}
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-slate-500">
                      {formatTimestamp(msg.createdAt)}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0d1017] px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1 || isLoading}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Prev
                </button>

                <span className="font-mono text-xs text-slate-400">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages || isLoading}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-45"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Message Detail View */}
          <section
            aria-label="Selected message details"
            className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5 sm:p-6 lg:col-span-7"
          >
            {selectedMessage ? (
              <div className="space-y-5">
                <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-white">
                        {selectedMessage.subject}
                      </h2>
                      {isLoadingDetail && (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin text-teal-400"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="text-sm text-slate-200">
                      {selectedMessage.name}{" "}
                      <span className="text-slate-500">·</span>{" "}
                      <a
                        href={`mailto:${selectedMessage.email}`}
                        className="text-teal-300 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                      >
                        {selectedMessage.email}
                      </a>
                    </p>
                    <p className="font-mono text-xs text-slate-400">
                      {formatTimestamp(selectedMessage.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleToggleRead(selectedMessage)}
                      disabled={updatingId === selectedMessage.id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
                    >
                      {updatingId === selectedMessage.id ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : selectedMessage.isRead ? (
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <MailOpen
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      )}
                      {selectedMessage.isRead
                        ? "Mark Unread"
                        : "Mark as Read"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDeleteTarget(selectedMessage);
                        setDeleteError(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition-colors hover:border-rose-400/50 hover:bg-rose-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#06070b] p-4 sm:p-5">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                    {selectedMessage.message}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[220px] items-center justify-center text-xs text-slate-400">
                Select a message from the list to view its details.
              </div>
            )}
          </section>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-msg-title"
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => {
              if (!isDeleting) {
                setDeleteTarget(null);
                setDeleteError(null);
              }
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#0d1017] p-6 shadow-2xl">
            <h2
              id="delete-msg-title"
              className="font-display text-lg font-semibold text-white"
            >
              Delete Message?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Are you sure you want to permanently delete the message{" "}
              <span className="font-semibold text-white">
                {deleteTarget.subject}
              </span>{" "}
              from {deleteTarget.name}?
            </p>

            {deleteError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteError(null);
                }}
                disabled={isDeleting}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:opacity-60"
              >
                {isDeleting ? (
                  <>
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
