"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { educationSchema, formatZodErrors } from "@/lib/validations/admin";

interface EducationRecord {
  id: string;
  degree: string;
  institution: string;
  location: string | null;
  period: string;
  summary: string;
  sortOrder: number;
}

interface EducationFormValues {
  degree: string;
  institution: string;
  location: string;
  period: string;
  summary: string;
  sortOrder: string;
}

const EMPTY_FORM: EducationFormValues = {
  degree: "",
  institution: "",
  location: "",
  period: "",
  summary: "",
  sortOrder: "0",
};

function toFormValues(item: EducationRecord): EducationFormValues {
  return {
    degree: item.degree ?? "",
    institution: item.institution ?? "",
    location: item.location ?? "",
    period: item.period ?? "",
    summary: item.summary ?? "",
    sortOrder: String(item.sortOrder ?? 0),
  };
}

export function EducationManager() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [items, setItems] = useState<EducationRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<EducationFormValues>(EMPTY_FORM);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [deleteTarget, setDeleteTarget] = useState<EducationRecord | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const redirectToLogin = useCallback(() => {
    router.push("/admin/login?next=/admin/education");
    router.refresh();
  }, [router]);

  const loadEducation = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await fetch("/api/admin/education", {
        method: "GET",
        cache: "no-store",
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        education?: EducationRecord[];
        error?: string;
      } | null;

      if (!response.ok || !Array.isArray(payload?.education)) {
        setLoadError(payload?.error ?? "Unable to load education records.");
        return;
      }

      setItems(payload.education);
    } catch {
      setLoadError(
        "Network error while loading education records. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [redirectToLogin]);

  useEffect(() => {
    void loadEducation();
  }, [loadEducation]);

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
      sortOrder: String(items.length),
    });
    setFieldErrors({});
    setSaveError(null);
    setBannerSuccess(null);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const openEditForm = (item: EducationRecord) => {
    setFormMode("edit");
    setEditingId(item.id);
    setValues(toFormValues(item));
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
      degree: values.degree,
      institution: values.institution,
      location: values.location.trim() === "" ? null : values.location.trim(),
      period: values.period,
      summary: values.summary,
      sortOrder: parsedSortOrder,
    };

    const parsed = educationSchema.safeParse(candidatePayload);
    if (!parsed.success) {
      setFieldErrors(formatZodErrors(parsed.error));
      setSaveError("Please fix the highlighted validation errors.");
      return;
    }

    setIsSaving(true);

    try {
      const endpoint =
        formMode === "create"
          ? "/api/admin/education"
          : `/api/admin/education/${editingId}`;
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
        education?: EducationRecord;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || !payload?.education) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setSaveError(payload?.error ?? "Unable to save education record.");
        return;
      }

      const savedDegree = payload.education.degree;
      setFormMode(null);
      setEditingId(null);
      setFieldErrors({});
      setBannerSuccess(
        formMode === "create"
          ? `Education "${savedDegree}" created successfully.`
          : `Education "${savedDegree}" updated successfully.`
      );
      await loadEducation();
      router.refresh();
    } catch {
      setSaveError(
        "Network error while saving education record. Your input has been preserved."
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
      const response = await fetch(`/api/admin/education/${deleteTarget.id}`, {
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
        setDeleteError(payload?.error ?? "Unable to delete education record.");
        return;
      }

      const deletedDegree = deleteTarget.degree;
      if (editingId === deleteTarget.id) {
        setFormMode(null);
        setEditingId(null);
      }
      setDeleteTarget(null);
      setBannerSuccess(`Education "${deletedDegree}" deleted successfully.`);
      await loadEducation();
      router.refresh();
    } catch {
      setDeleteError("Network error while deleting record. Please try again.");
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
            Education
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage academic degrees, institutions, and study periods.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadEducation()}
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
            New Education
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
                {formMode === "create"
                  ? "Create Education"
                  : "Edit Education"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {formMode === "create"
                  ? "Add a verified degree or academic program."
                  : `Editing "${values.degree || "education"}"`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => !isSaving && setFormMode(null)}
              disabled={isSaving}
              aria-label="Close education form"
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
                htmlFor="edu-degree"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Degree / Qualification <span className="text-rose-400">*</span>
              </label>
              <input
                id="edu-degree"
                name="degree"
                type="text"
                required
                value={values.degree}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, degree: e.target.value }));
                  clearFieldError("degree");
                }}
                aria-invalid={Boolean(fieldErrors.degree)}
                className={fieldClass("degree")}
              />
              {fieldErrors.degree && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.degree}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="edu-institution"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Institution <span className="text-rose-400">*</span>
              </label>
              <input
                id="edu-institution"
                name="institution"
                type="text"
                required
                value={values.institution}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    institution: e.target.value,
                  }));
                  clearFieldError("institution");
                }}
                aria-invalid={Boolean(fieldErrors.institution)}
                className={fieldClass("institution")}
              />
              {fieldErrors.institution && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.institution}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="edu-period"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Period / Completion Year{" "}
                <span className="text-rose-400">*</span>
              </label>
              <input
                id="edu-period"
                name="period"
                type="text"
                required
                placeholder="e.g. June 2023 – May 2026"
                value={values.period}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, period: e.target.value }));
                  clearFieldError("period");
                }}
                aria-invalid={Boolean(fieldErrors.period)}
                className={fieldClass("period")}
              />
              {fieldErrors.period && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.period}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="edu-location"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Location{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="edu-location"
                name="location"
                type="text"
                placeholder="e.g. Ahmedabad, Gujarat"
                value={values.location}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, location: e.target.value }));
                  clearFieldError("location");
                }}
                aria-invalid={Boolean(fieldErrors.location)}
                className={fieldClass("location")}
              />
              {fieldErrors.location && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.location}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="edu-sortOrder"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Sort Order
              </label>
              <input
                id="edu-sortOrder"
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
                htmlFor="edu-summary"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Summary <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="edu-summary"
                name="summary"
                rows={3}
                required
                value={values.summary}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, summary: e.target.value }));
                  clearFieldError("summary");
                }}
                aria-invalid={Boolean(fieldErrors.summary)}
                className={fieldClass("summary")}
              />
              {fieldErrors.summary && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.summary}
                </p>
              )}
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
                  {formMode === "create"
                    ? "Create Education"
                    : "Save Changes"}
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
            <span>Loading education records...</span>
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
                  Failed to load education
                </p>
                <p className="mt-1 text-xs text-rose-200/90">{loadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadEducation()}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white hover:border-teal-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0d1017] p-10 text-center">
          <GraduationCap
            className="mx-auto h-8 w-8 text-slate-500"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-base font-semibold text-white">
            No education records yet
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Add your academic degree or qualification record.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Education
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="font-mono text-xs text-slate-400">
            Showing {items.length}{" "}
            {items.length === 1 ? "education record" : "education records"}
          </p>

          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5 sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-white">
                        {item.degree}
                      </h2>
                      <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                        #{item.sortOrder}
                      </span>
                    </div>

                    <p className="text-sm font-medium text-slate-200">
                      {item.institution}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="font-mono">{item.period}</span>
                      {item.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                          {item.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteTarget(item);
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
                  {item.summary}
                </p>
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
          aria-labelledby="delete-edu-title"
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
              id="delete-edu-title"
              className="font-display text-lg font-semibold text-white"
            >
              Delete Education Record?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-white">
                {deleteTarget.degree}
              </span>{" "}
              from {deleteTarget.institution}?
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
