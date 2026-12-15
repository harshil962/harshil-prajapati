"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { formatZodErrors, projectSchema } from "@/lib/validations/admin";

interface ProjectRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  status: string;
  category: string;
  summary: string;
  highlights: string[];
  technologies: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  coverImage: string | null;
  screenshots: string[];
  featured: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

interface ProjectFormValues {
  title: string;
  slug: string;
  subtitle: string;
  status: string;
  category: string;
  summary: string;
  highlightsText: string;
  technologiesText: string;
  githubUrl: string;
  liveUrl: string;
  coverImage: string;
  screenshotsText: string;
  featured: boolean;
  sortOrder: string;
}

const EMPTY_FORM: ProjectFormValues = {
  title: "",
  slug: "",
  subtitle: "",
  status: "",
  category: "",
  summary: "",
  highlightsText: "",
  technologiesText: "",
  githubUrl: "",
  liveUrl: "",
  coverImage: "",
  screenshotsText: "",
  featured: true,
  sortOrder: "0",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function toFormValues(project: ProjectRecord): ProjectFormValues {
  return {
    title: project.title ?? "",
    slug: project.slug ?? "",
    subtitle: project.subtitle ?? "",
    status: project.status ?? "",
    category: project.category ?? "",
    summary: project.summary ?? "",
    highlightsText: (project.highlights ?? []).join("\n"),
    technologiesText: (project.technologies ?? []).join("\n"),
    githubUrl: project.githubUrl ?? "",
    liveUrl: project.liveUrl ?? "",
    coverImage: project.coverImage ?? "",
    screenshotsText: (project.screenshots ?? []).join("\n"),
    featured: Boolean(project.featured),
    sortOrder: String(project.sortOrder ?? 0),
  };
}

export function ProjectsManager() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<ProjectFormValues>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const redirectToLogin = useCallback(() => {
    router.push("/admin/login?next=/admin/projects");
    router.refresh();
  }, [router]);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await fetch("/api/admin/projects", {
        method: "GET",
        cache: "no-store",
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        projects?: ProjectRecord[];
        error?: string;
      } | null;

      if (!response.ok || !Array.isArray(payload?.projects)) {
        setLoadError(payload?.error ?? "Unable to load projects.");
        return;
      }

      setProjects(payload.projects);
    } catch {
      setLoadError("Network error while loading projects. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [redirectToLogin]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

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
    setValues({
      ...EMPTY_FORM,
      sortOrder: String(projects.length),
    });
    setSlugTouched(false);
    setFieldErrors({});
    setSaveError(null);
    setBannerSuccess(null);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const openEditForm = (project: ProjectRecord) => {
    setFormMode("edit");
    setEditingId(project.id);
    setValues(toFormValues(project));
    setSlugTouched(true);
    setFieldErrors({});
    setSaveError(null);
    setBannerSuccess(null);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const closeForm = () => {
    if (isSaving) return;
    setFormMode(null);
    setEditingId(null);
    setFieldErrors({});
    setSaveError(null);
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

  const handleTitleChange = (nextTitle: string) => {
    setValues((prev) => ({
      ...prev,
      title: nextTitle,
      slug:
        formMode === "create" && !slugTouched
          ? slugify(nextTitle)
          : prev.slug,
    }));
    clearFieldError("title");
    if (formMode === "create" && !slugTouched) {
      clearFieldError("slug");
    }
    setSaveError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving || !formMode) return;

    setSaveError(null);
    setBannerSuccess(null);
    setFieldErrors({});

    const parsedSortOrder = Number(values.sortOrder);
    if (
      values.sortOrder.trim() === "" ||
      Number.isNaN(parsedSortOrder) ||
      !Number.isInteger(parsedSortOrder)
    ) {
      setFieldErrors({ sortOrder: "Sort order must be a whole number." });
      setSaveError("Please fix the highlighted validation errors.");
      return;
    }

    const candidatePayload = {
      title: values.title,
      slug: values.slug,
      subtitle: values.subtitle,
      status: values.status,
      category: values.category,
      summary: values.summary,
      highlights: splitLines(values.highlightsText),
      technologies: splitLines(values.technologiesText),
      githubUrl:
        values.githubUrl.trim() === "" ? null : values.githubUrl.trim(),
      liveUrl: values.liveUrl.trim() === "" ? null : values.liveUrl.trim(),
      coverImage:
        values.coverImage.trim() === "" ? null : values.coverImage.trim(),
      screenshots: splitLines(values.screenshotsText),
      featured: values.featured,
      sortOrder: parsedSortOrder,
    };

    const parsed = projectSchema.safeParse(candidatePayload);
    if (!parsed.success) {
      setFieldErrors(formatZodErrors(parsed.error));
      setSaveError("Please fix the highlighted validation errors.");
      return;
    }

    setIsSaving(true);

    try {
      const endpoint =
        formMode === "create"
          ? "/api/admin/projects"
          : `/api/admin/projects/${editingId}`;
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
        project?: ProjectRecord;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || !payload?.project) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        if (response.status === 409) {
          setFieldErrors((prev) => ({
            ...prev,
            slug:
              payload?.error ??
              "A project with this slug already exists. Choose a unique slug.",
          }));
        }
        setSaveError(payload?.error ?? "Unable to save project.");
        return;
      }

      const savedTitle = payload.project.title;
      setFormMode(null);
      setEditingId(null);
      setFieldErrors({});
      setBannerSuccess(
        formMode === "create"
          ? `Project "${savedTitle}" created successfully.`
          : `Project "${savedTitle}" updated successfully.`
      );
      await loadProjects();
      router.refresh();
    } catch {
      setSaveError(
        "Network error while saving project. Your input has been preserved."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);
    setDeleteError(null);
    setBannerSuccess(null);

    try {
      const response = await fetch(`/api/admin/projects/${deleteTarget.id}`, {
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
        setDeleteError(payload?.error ?? "Unable to delete project.");
        return;
      }

      const deletedTitle = deleteTarget.title;
      if (editingId === deleteTarget.id) {
        setFormMode(null);
        setEditingId(null);
      }
      setDeleteTarget(null);
      setBannerSuccess(`Project "${deletedTitle}" deleted successfully.`);
      await loadProjects();
      router.refresh();
    } catch {
      setDeleteError("Network error while deleting project. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const inputBase =
    "w-full rounded-xl border bg-[#06070b] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400/70";

  const fieldClass = (errorKey: string) =>
    `${inputBase} ${
      fieldErrors[errorKey]
        ? "border-rose-400/60 focus:border-rose-400"
        : "border-white/10 focus:border-teal-400/60"
    }`;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Create, edit, reorder, and manage portfolio projects stored in
            PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadProjects()}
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
            className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06070b]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Project
          </button>
        </div>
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
                {formMode === "create" ? "Create Project" : "Edit Project"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {formMode === "create"
                  ? "Add a new project entry to the portfolio."
                  : `Editing "${values.title || "project"}"`}
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              disabled={isSaving}
              aria-label="Close project form"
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
                htmlFor="proj-title"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="proj-title"
                name="title"
                type="text"
                required
                value={values.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={
                  fieldErrors.title ? "proj-title-error" : undefined
                }
                className={fieldClass("title")}
              />
              {fieldErrors.title && (
                <p id="proj-title-error" className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="proj-slug"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Slug <span className="text-rose-400">*</span>
              </label>
              <input
                id="proj-slug"
                name="slug"
                type="text"
                required
                placeholder="e.g. metro-shoes-recently-viewed"
                value={values.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setValues((prev) => ({ ...prev, slug: e.target.value }));
                  clearFieldError("slug");
                  setSaveError(null);
                }}
                aria-invalid={Boolean(fieldErrors.slug)}
                aria-describedby={
                  fieldErrors.slug ? "proj-slug-error" : undefined
                }
                className={`${fieldClass("slug")} font-mono`}
              />
              {fieldErrors.slug && (
                <p id="proj-slug-error" className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.slug}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="proj-subtitle"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Subtitle / Short Description{" "}
                <span className="text-rose-400">*</span>
              </label>
              <input
                id="proj-subtitle"
                name="subtitle"
                type="text"
                required
                value={values.subtitle}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, subtitle: e.target.value }));
                  clearFieldError("subtitle");
                }}
                aria-invalid={Boolean(fieldErrors.subtitle)}
                aria-describedby={
                  fieldErrors.subtitle ? "proj-subtitle-error" : undefined
                }
                className={fieldClass("subtitle")}
              />
              {fieldErrors.subtitle && (
                <p
                  id="proj-subtitle-error"
                  className="mt-1.5 text-xs text-rose-300"
                >
                  {fieldErrors.subtitle}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="proj-category"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Category <span className="text-rose-400">*</span>
              </label>
              <input
                id="proj-category"
                name="category"
                type="text"
                required
                placeholder="e.g. Shopify Storefront"
                value={values.category}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, category: e.target.value }));
                  clearFieldError("category");
                }}
                aria-invalid={Boolean(fieldErrors.category)}
                aria-describedby={
                  fieldErrors.category ? "proj-category-error" : undefined
                }
                className={fieldClass("category")}
              />
              {fieldErrors.category && (
                <p
                  id="proj-category-error"
                  className="mt-1.5 text-xs text-rose-300"
                >
                  {fieldErrors.category}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="proj-status"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Status <span className="text-rose-400">*</span>
              </label>
              <input
                id="proj-status"
                name="status"
                type="text"
                required
                placeholder="e.g. Implemented Integration"
                value={values.status}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, status: e.target.value }));
                  clearFieldError("status");
                }}
                aria-invalid={Boolean(fieldErrors.status)}
                aria-describedby={
                  fieldErrors.status ? "proj-status-error" : undefined
                }
                className={fieldClass("status")}
              />
              {fieldErrors.status && (
                <p
                  id="proj-status-error"
                  className="mt-1.5 text-xs text-rose-300"
                >
                  {fieldErrors.status}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="proj-summary"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Full Summary / Description{" "}
                <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="proj-summary"
                name="summary"
                rows={4}
                required
                value={values.summary}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, summary: e.target.value }));
                  clearFieldError("summary");
                }}
                aria-invalid={Boolean(fieldErrors.summary)}
                aria-describedby={
                  fieldErrors.summary ? "proj-summary-error" : undefined
                }
                className={fieldClass("summary")}
              />
              {fieldErrors.summary && (
                <p
                  id="proj-summary-error"
                  className="mt-1.5 text-xs text-rose-300"
                >
                  {fieldErrors.summary}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="proj-highlights"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Key Highlights (one per line)
              </label>
              <textarea
                id="proj-highlights"
                name="highlights"
                rows={4}
                placeholder="Shopify Liquid section integration&#10;Client-side JavaScript tracking"
                value={values.highlightsText}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    highlightsText: e.target.value,
                  }));
                  clearFieldError("highlights");
                }}
                aria-invalid={Boolean(fieldErrors.highlights)}
                className={fieldClass("highlights")}
              />
              {fieldErrors.highlights && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.highlights}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="proj-technologies"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Technologies (one per line)
              </label>
              <textarea
                id="proj-technologies"
                name="technologies"
                rows={4}
                placeholder="Shopify Liquid&#10;JavaScript&#10;Django REST Framework"
                value={values.technologiesText}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    technologiesText: e.target.value,
                  }));
                  clearFieldError("technologies");
                }}
                aria-invalid={Boolean(fieldErrors.technologies)}
                className={fieldClass("technologies")}
              />
              {fieldErrors.technologies && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.technologies}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="proj-githubUrl"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                GitHub URL{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="proj-githubUrl"
                name="githubUrl"
                type="url"
                placeholder="https://github.com/..."
                value={values.githubUrl}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, githubUrl: e.target.value }));
                  clearFieldError("githubUrl");
                }}
                aria-invalid={Boolean(fieldErrors.githubUrl)}
                className={fieldClass("githubUrl")}
              />
              {fieldErrors.githubUrl && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.githubUrl}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="proj-liveUrl"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Live Demo URL{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="proj-liveUrl"
                name="liveUrl"
                type="url"
                placeholder="https://..."
                value={values.liveUrl}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, liveUrl: e.target.value }));
                  clearFieldError("liveUrl");
                }}
                aria-invalid={Boolean(fieldErrors.liveUrl)}
                className={fieldClass("liveUrl")}
              />
              {fieldErrors.liveUrl && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.liveUrl}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="proj-coverImage"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Cover Image URL or `/images/...` Path{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="proj-coverImage"
                name="coverImage"
                type="text"
                placeholder="/images/projects/demo.png or https://..."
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
                htmlFor="proj-sortOrder"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Sort Order
              </label>
              <input
                id="proj-sortOrder"
                name="sortOrder"
                type="number"
                min={0}
                max={10000}
                step={1}
                value={values.sortOrder}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, sortOrder: e.target.value }));
                  clearFieldError("sortOrder");
                }}
                aria-invalid={Boolean(fieldErrors.sortOrder)}
                className={fieldClass("sortOrder")}
              />
              {fieldErrors.sortOrder && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.sortOrder}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="proj-screenshots"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Screenshots (one URL or `/images/...` path per line, optional)
              </label>
              <textarea
                id="proj-screenshots"
                name="screenshots"
                rows={3}
                placeholder="/images/projects/screen-1.png"
                value={values.screenshotsText}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    screenshotsText: e.target.value,
                  }));
                  clearFieldError("screenshots");
                }}
                aria-invalid={Boolean(fieldErrors.screenshots)}
                className={fieldClass("screenshots")}
              />
              {fieldErrors.screenshots && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.screenshots}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={values.featured}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      featured: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-white/20 bg-[#06070b] text-teal-400 focus:ring-2 focus:ring-teal-400"
                />
                <span>Featured on portfolio homepage</span>
              </label>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={closeForm}
              disabled={isSaving}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 disabled:opacity-60"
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
                  {formMode === "create" ? "Create Project" : "Save Changes"}
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Content States */}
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
            <span>Loading projects...</span>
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
                  Failed to load projects
                </p>
                <p className="mt-1 text-xs text-rose-200/90">{loadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadProjects()}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-teal-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0d1017] p-10 text-center">
          <FolderKanban
            className="mx-auto h-8 w-8 text-slate-500"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-base font-semibold text-white">
            No projects yet
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Add your first portfolio project to manage it here.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Project
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="font-mono text-xs text-slate-400">
            Showing {projects.length}{" "}
            {projects.length === 1 ? "project" : "projects"}
          </p>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {projects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5 transition-colors hover:border-white/15"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-white">
                          {project.title}
                        </h3>
                        {project.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-teal-400/30 bg-teal-400/10 px-2 py-0.5 font-mono text-[10px] text-teal-300">
                            <Star className="h-2.5 w-2.5" aria-hidden="true" />
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-300">
                        {project.subtitle}
                      </p>
                    </div>

                    <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[11px] text-slate-400">
                      #{project.sortOrder}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                    <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-slate-300">
                      /{project.slug}
                    </span>
                    <span className="rounded-md border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 text-sky-300">
                      {project.category}
                    </span>
                    <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-slate-300">
                      {project.status}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-400">
                    {project.summary}
                  </p>

                  {project.technologies.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/[0.08] bg-[#06070b] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-400 hover:text-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                      >
                        GitHub
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-400 hover:text-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                      >
                        Live
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(project)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDeleteTarget(project);
                        setDeleteError(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition-colors hover:border-rose-400/50 hover:bg-rose-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-project-title"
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
              id="delete-project-title"
              className="font-display text-lg font-semibold text-white"
            >
              Delete Project?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-white">
                {deleteTarget.title}
              </span>{" "}
              (<span className="font-mono text-xs">{deleteTarget.slug}</span>)?
              This action cannot be undone.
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
                    Delete Project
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
