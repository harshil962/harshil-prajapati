"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { blogPostSchema, formatZodErrors } from "@/lib/validations/admin";

interface BlogPostRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  tags: string[];
  published: boolean;
  publishedAt: string | null;
  authorId: string;
  author: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface BlogFormValues {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  tagsText: string;
  published: boolean;
  publishedAtLocal: string;
}

type PublishFilter = "all" | "published" | "drafts";

const PAGE_LIMIT = 10;

const EMPTY_FORM: BlogFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  tagsText: "",
  published: false,
  publishedAtLocal: "",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseTags(text: string): string[] {
  return text
    .split(",")
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toFormValues(post: BlogPostRecord): BlogFormValues {
  return {
    title: post.title ?? "",
    slug: post.slug ?? "",
    excerpt: post.excerpt ?? "",
    content: post.content ?? "",
    coverImage: post.coverImage ?? "",
    tagsText: (post.tags ?? []).join(", "),
    published: Boolean(post.published),
    publishedAtLocal: toDatetimeLocalValue(post.publishedAt),
  };
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function BlogManager() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [filter, setFilter] = useState<PublishFilter>("all");

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<BlogFormValues>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [deleteTarget, setDeleteTarget] = useState<BlogPostRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const redirectToLogin = useCallback(() => {
    router.push("/admin/login?next=/admin/blog");
    router.refresh();
  }, [router]);

  const loadPosts = useCallback(
    async (targetPage: number, targetFilter: PublishFilter) => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: String(PAGE_LIMIT),
        });
        if (targetFilter === "published") params.set("published", "true");
        if (targetFilter === "drafts") params.set("published", "false");

        const response = await fetch(`/api/admin/blog?${params.toString()}`, {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401) {
          redirectToLogin();
          return;
        }

        const payload = (await response.json().catch(() => null)) as {
          items?: BlogPostRecord[];
          total?: number;
          page?: number;
          totalPages?: number;
          error?: string;
        } | null;

        if (!response.ok || !Array.isArray(payload?.items)) {
          setLoadError(payload?.error ?? "Unable to load blog posts.");
          return;
        }

        setPosts(payload.items);
        setTotal(payload.total ?? 0);
        setPage(payload.page ?? targetPage);
        setTotalPages(payload.totalPages ?? 0);
      } catch {
        setLoadError(
          "Network error while loading blog posts. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [redirectToLogin]
  );

  useEffect(() => {
    void loadPosts(page, filter);
  }, [loadPosts, page, filter]);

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

  const openCreateForm = () => {
    setFormMode("create");
    setEditingId(null);
    setValues(EMPTY_FORM);
    setSlugTouched(false);
    setFieldErrors({});
    setSaveError(null);
    setBannerSuccess(null);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const openEditForm = (post: BlogPostRecord) => {
    setFormMode("edit");
    setEditingId(post.id);
    setValues(toFormValues(post));
    setSlugTouched(true);
    setFieldErrors({});
    setSaveError(null);
    setBannerSuccess(null);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const clearFieldError = (key: string) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleFilterChange = (nextFilter: PublishFilter) => {
    if (nextFilter === filter) return;
    setFilter(nextFilter);
    setPage(1);
    setBannerSuccess(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving || !formMode) return;

    setSaveError(null);
    setBannerSuccess(null);
    setFieldErrors({});

    let resolvedPublishedAt: string | null = null;
    if (values.publishedAtLocal.trim() !== "") {
      const parsedDate = new Date(values.publishedAtLocal);
      if (Number.isNaN(parsedDate.getTime())) {
        setFieldErrors({ publishedAt: "Invalid publish date/time." });
        setSaveError("Please fix the highlighted validation errors.");
        return;
      }
      resolvedPublishedAt = parsedDate.toISOString();
    }

    const candidatePayload = {
      title: values.title,
      slug: values.slug,
      excerpt: values.excerpt,
      content: values.content,
      coverImage:
        values.coverImage.trim() === "" ? null : values.coverImage.trim(),
      tags: parseTags(values.tagsText),
      published: values.published,
      publishedAt: resolvedPublishedAt,
    };

    const parsed = blogPostSchema.safeParse(candidatePayload);
    if (!parsed.success) {
      setFieldErrors(formatZodErrors(parsed.error));
      setSaveError("Please fix the highlighted validation errors.");
      return;
    }

    setIsSaving(true);

    try {
      const endpoint =
        formMode === "create"
          ? "/api/admin/blog"
          : `/api/admin/blog/${editingId}`;
      const method = formMode === "create" ? "POST" : "PUT";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        post?: BlogPostRecord;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || !payload?.post) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        if (response.status === 409) {
          setFieldErrors((prev) => ({
            ...prev,
            slug:
              payload?.error ??
              "A blog post with this slug already exists. Choose a unique slug.",
          }));
        }
        setSaveError(payload?.error ?? "Unable to save blog post.");
        return;
      }

      const savedTitle = payload.post.title;
      setFormMode(null);
      setEditingId(null);
      setFieldErrors({});
      setBannerSuccess(
        formMode === "create"
          ? `Post "${savedTitle}" created successfully.`
          : `Post "${savedTitle}" updated successfully.`
      );
      await loadPosts(page, filter);
      router.refresh();
    } catch {
      setSaveError(
        "Network error while saving post. Your input has been preserved."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublished = async (post: BlogPostRecord) => {
    if (togglingId) return;

    setTogglingId(post.id);
    setBannerSuccess(null);

    try {
      const response = await fetch(`/api/admin/blog/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !post.published }),
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        post?: BlogPostRecord;
        error?: string;
      } | null;

      if (!response.ok || !payload?.post) {
        setLoadError(payload?.error ?? "Unable to update post status.");
        return;
      }

      setBannerSuccess(
        payload.post.published
          ? `Post "${payload.post.title}" published.`
          : `Post "${payload.post.title}" moved to drafts.`
      );
      await loadPosts(page, filter);
      router.refresh();
    } catch {
      setLoadError("Network error while updating post status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);
    setDeleteError(null);
    setBannerSuccess(null);

    try {
      const response = await fetch(`/api/admin/blog/${deleteTarget.id}`, {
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
        setDeleteError(payload?.error ?? "Unable to delete blog post.");
        return;
      }

      const deletedTitle = deleteTarget.title;
      if (editingId === deleteTarget.id) {
        setFormMode(null);
        setEditingId(null);
      }
      setDeleteTarget(null);
      setBannerSuccess(`Post "${deletedTitle}" deleted successfully.`);

      const nextPage = posts.length === 1 && page > 1 ? page - 1 : page;
      setPage(nextPage);
      await loadPosts(nextPage, filter);
      router.refresh();
    } catch {
      setDeleteError("Network error while deleting post. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const inputBase =
    "w-full rounded-xl border bg-[#06070b] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400/70";

  const fieldClass = (key: string) =>
    `${inputBase} ${
      fieldErrors[key]
        ? "border-rose-400/60 focus:border-rose-400"
        : "border-white/10 focus:border-teal-400/60"
    }`;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            Blog Posts
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Draft, publish, edit, and organize technical articles. Authors are
            assigned automatically from your signed-in session.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadPosts(page, filter)}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Post
          </button>
        </div>
      </div>

      {/* Filters & Count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter blog posts by publish status"
          className="inline-flex rounded-xl border border-white/[0.08] bg-[#0d1017] p-1"
        >
          {(
            [
              { key: "all", label: "All" },
              { key: "published", label: "Published" },
              { key: "drafts", label: "Drafts" },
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
          {total} {total === 1 ? "post" : "posts"}
        </p>
      </div>

      {/* Feedback Banner */}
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

      {/* Create / Edit Form */}
      {formMode && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-teal-400/25 bg-[#0d1017] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                {formMode === "create" ? "Create Blog Post" : "Edit Blog Post"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {formMode === "create"
                  ? "Write a draft or publish an article directly."
                  : `Editing "${values.title || "post"}"`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => !isSaving && setFormMode(null)}
              disabled={isSaving}
              aria-label="Close blog post form"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {saveError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{saveError}</span>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="blog-title"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="blog-title"
                name="title"
                type="text"
                required
                value={values.title}
                onChange={(e) => {
                  const next = e.target.value;
                  setValues((prev) => ({
                    ...prev,
                    title: next,
                    slug:
                      formMode === "create" && !slugTouched
                        ? slugify(next)
                        : prev.slug,
                  }));
                  clearFieldError("title");
                  if (formMode === "create" && !slugTouched) {
                    clearFieldError("slug");
                  }
                }}
                aria-invalid={Boolean(fieldErrors.title)}
                className={fieldClass("title")}
              />
              {fieldErrors.title && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="blog-slug"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Slug <span className="text-rose-400">*</span>
              </label>
              <input
                id="blog-slug"
                name="slug"
                type="text"
                required
                value={values.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setValues((prev) => ({ ...prev, slug: e.target.value }));
                  clearFieldError("slug");
                }}
                aria-invalid={Boolean(fieldErrors.slug)}
                className={`${fieldClass("slug")} font-mono`}
              />
              {fieldErrors.slug && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.slug}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="blog-excerpt"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Excerpt <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="blog-excerpt"
                name="excerpt"
                rows={2}
                required
                value={values.excerpt}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, excerpt: e.target.value }));
                  clearFieldError("excerpt");
                }}
                aria-invalid={Boolean(fieldErrors.excerpt)}
                className={fieldClass("excerpt")}
              />
              {fieldErrors.excerpt && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.excerpt}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="blog-content"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Content <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="blog-content"
                name="content"
                rows={8}
                required
                value={values.content}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, content: e.target.value }));
                  clearFieldError("content");
                }}
                aria-invalid={Boolean(fieldErrors.content)}
                className={fieldClass("content")}
              />
              {fieldErrors.content && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.content}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="blog-coverImage"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Cover Image URL or `/images/...` Path{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="blog-coverImage"
                name="coverImage"
                type="text"
                placeholder="/images/blog/cover.png or https://..."
                value={values.coverImage}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    coverImage: e.target.value,
                  }));
                  clearFieldError("coverImage");
                }}
                aria-invalid={Boolean(fieldErrors.coverImage)}
                className={fieldClass("coverImage")}
              />
              {fieldErrors.coverImage && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.coverImage}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="blog-tags"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Tags (comma-separated, optional)
              </label>
              <input
                id="blog-tags"
                name="tags"
                type="text"
                placeholder="Shopify, Liquid, Next.js"
                value={values.tagsText}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, tagsText: e.target.value }));
                  clearFieldError("tags");
                }}
                aria-invalid={Boolean(fieldErrors.tags)}
                className={fieldClass("tags")}
              />
              {fieldErrors.tags && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.tags}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="blog-publishedAt"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Publish Date / Time{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="blog-publishedAt"
                name="publishedAt"
                type="datetime-local"
                value={values.publishedAtLocal}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    publishedAtLocal: e.target.value,
                  }));
                  clearFieldError("publishedAt");
                }}
                aria-invalid={Boolean(fieldErrors.publishedAt)}
                className={fieldClass("publishedAt")}
              />
              {fieldErrors.publishedAt && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.publishedAt}
                </p>
              )}
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={values.published}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      published: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-white/20 bg-[#06070b] text-teal-400 focus:ring-2 focus:ring-teal-400"
                />
                <span>Published</span>
              </label>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={() => setFormMode(null)}
              disabled={isSaving}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  {formMode === "create" ? "Create Post" : "Save Changes"}
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* List / States */}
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
            <span>Loading blog posts...</span>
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
                  Failed to load blog posts
                </p>
                <p className="mt-1 text-xs text-rose-200/90">{loadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadPosts(page, filter)}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white hover:border-teal-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0d1017] p-10 text-center">
          <FileText
            className="mx-auto h-8 w-8 text-slate-500"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-base font-semibold text-white">
            No blog posts found
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {filter === "all"
              ? "Create your first draft or published article."
              : `No ${filter} posts found.`}
          </p>
          {filter === "all" && (
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Post
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-4">
            {posts.map((post) => (
              <article
                key={post.id}
                className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5 sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-white">
                        {post.title}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                          post.published
                            ? "border border-teal-400/30 bg-teal-400/10 text-teal-300"
                            : "border border-amber-400/30 bg-amber-400/10 text-amber-300"
                        }`}
                      >
                        {post.published ? "Published" : "Draft"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono text-slate-300">
                        /{post.slug}
                      </span>
                      <span>·</span>
                      <span>Author: {post.author?.name ?? "Admin"}</span>
                      {post.publishedAt && (
                        <>
                          <span>·</span>
                          <span>{formatDate(post.publishedAt)}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleTogglePublished(post)}
                      disabled={togglingId === post.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
                    >
                      {togglingId === post.id ? (
                        <Loader2
                          className="h-3 w-3 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Globe className="h-3 w-3" aria-hidden="true" />
                      )}
                      {post.published ? "Unpublish" : "Publish"}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(post)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDeleteTarget(post);
                        setDeleteError(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:border-rose-400/50 hover:bg-rose-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  {post.excerpt}
                </p>

                {post.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/[0.08] bg-[#06070b] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0d1017] px-4 py-2.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || isLoading}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-45"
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
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-blog-title"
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
              id="delete-blog-title"
              className="font-display text-lg font-semibold text-white"
            >
              Delete Blog Post?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-white">
                {deleteTarget.title}
              </span>{" "}
              (<span className="font-mono text-xs">{deleteTarget.slug}</span>)?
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
