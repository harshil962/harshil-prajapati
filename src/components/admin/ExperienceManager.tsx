"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { experienceSchema, formatZodErrors } from "@/lib/validations/admin";

interface ExperienceRecord {
  id: string;
  role: string;
  organization: string;
  location: string | null;
  period: string;
  isCurrent: boolean;
  type: string;
  summary: string;
  focusAreas: string[];
  sortOrder: number;
}

interface ExperienceFormValues {
  role: string;
  organization: string;
  location: string;
  period: string;
  isCurrent: boolean;
  type: string;
  summary: string;
  focusAreasText: string;
  sortOrder: string;
}

const EMPTY_FORM: ExperienceFormValues = {
  role: "",
  organization: "",
  location: "",
  period: "",
  isCurrent: false,
  type: "",
  summary: "",
  focusAreasText: "",
  sortOrder: "0",
};

function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function toFormValues(item: ExperienceRecord): ExperienceFormValues {
  return {
    role: item.role ?? "",
    organization: item.organization ?? "",
    location: item.location ?? "",
    period: item.period ?? "",
    isCurrent: Boolean(item.isCurrent),
    type: item.type ?? "",
    summary: item.summary ?? "",
    focusAreasText: (item.focusAreas ?? []).join("\n"),
    sortOrder: String(item.sortOrder ?? 0),
  };
}

export function ExperienceManager() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [items, setItems] = useState<ExperienceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<ExperienceFormValues>(EMPTY_FORM);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [deleteTarget, setDeleteTarget] = useState<ExperienceRecord | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const redirectToLogin = useCallback(() => {
    router.push("/admin/login?next=/admin/experience");
    router.refresh();
  }, [router]);

  const loadExperience = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await fetch("/api/admin/experience", {
        method: "GET",
        cache: "no-store",
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        experience?: ExperienceRecord[];
        error?: string;
      } | null;

      if (!response.ok || !Array.isArray(payload?.experience)) {
        setLoadError(payload?.error ?? "Unable to load experience records.");
        return;
      }

      setItems(payload.experience);
    } catch {
      setLoadError(
        "Network error while loading experience records. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [redirectToLogin]);

  useEffect(() => {
    void loadExperience();
  }, [loadExperience]);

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

  const openEditForm = (item: ExperienceRecord) => {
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
      role: values.role,
      organization: values.organization,
      location: values.location.trim() === "" ? null : values.location.trim(),
      period: values.period,
      isCurrent: values.isCurrent,
      type: values.type,
      summary: values.summary,
      focusAreas: splitLines(values.focusAreasText),
      sortOrder: parsedSortOrder,
    };

    const parsed = experienceSchema.safeParse(candidatePayload);
    if (!parsed.success) {
      setFieldErrors(formatZodErrors(parsed.error));
      setSaveError("Please fix the highlighted validation errors.");
      return;
    }

    setIsSaving(true);

    try {
      const endpoint =
        formMode === "create"
          ? "/api/admin/experience"
          : `/api/admin/experience/${editingId}`;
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
        experience?: ExperienceRecord;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || !payload?.experience) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setSaveError(payload?.error ?? "Unable to save experience record.");
        return;
      }

      const savedRole = payload.experience.role;
      setFormMode(null);
      setEditingId(null);
      setFieldErrors({});
      setBannerSuccess(
        formMode === "create"
          ? `Experience "${savedRole}" created successfully.`
          : `Experience "${savedRole}" updated successfully.`
      );
      await loadExperience();
      router.refresh();
    } catch {
      setSaveError(
        "Network error while saving experience record. Your input has been preserved."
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
      const response = await fetch(
        `/api/admin/experience/${deleteTarget.id}`,
        { method: "DELETE" }
      );

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!response.ok) {
        setDeleteError(payload?.error ?? "Unable to delete experience record.");
        return;
      }

      const deletedRole = deleteTarget.role;
      if (editingId === deleteTarget.id) {
        setFormMode(null);
        setEditingId(null);
      }
      setDeleteTarget(null);
      setBannerSuccess(`Experience "${deletedRole}" deleted successfully.`);
      await loadExperience();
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
            Experience
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage work experience, internships, roles, and focus areas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadExperience()}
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
            New Experience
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
                  ? "Create Experience"
                  : "Edit Experience"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {formMode === "create"
                  ? "Add a verified role or internship milestone."
                  : `Editing "${values.role || "experience"}"`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => !isSaving && setFormMode(null)}
              disabled={isSaving}
              aria-label="Close experience form"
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
                htmlFor="exp-role"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Role / Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="exp-role"
                name="role"
                type="text"
                required
                value={values.role}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, role: e.target.value }));
                  clearFieldError("role");
                }}
                aria-invalid={Boolean(fieldErrors.role)}
                className={fieldClass("role")}
              />
              {fieldErrors.role && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.role}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="exp-organization"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Organization <span className="text-rose-400">*</span>
              </label>
              <input
                id="exp-organization"
                name="organization"
                type="text"
                required
                value={values.organization}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    organization: e.target.value,
                  }));
                  clearFieldError("organization");
                }}
                aria-invalid={Boolean(fieldErrors.organization)}
                className={fieldClass("organization")}
              />
              {fieldErrors.organization && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.organization}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="exp-type"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Employment Type <span className="text-rose-400">*</span>
              </label>
              <input
                id="exp-type"
                name="type"
                type="text"
                required
                placeholder="e.g. Internship, Full-time, Contract"
                value={values.type}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, type: e.target.value }));
                  clearFieldError("type");
                }}
                aria-invalid={Boolean(fieldErrors.type)}
                className={fieldClass("type")}
              />
              {fieldErrors.type && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.type}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="exp-period"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Period <span className="text-rose-400">*</span>
              </label>
              <input
                id="exp-period"
                name="period"
                type="text"
                required
                placeholder="e.g. September 2026 – Present"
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
                htmlFor="exp-location"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Location{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="exp-location"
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
                htmlFor="exp-sortOrder"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Sort Order
              </label>
              <input
                id="exp-sortOrder"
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
                htmlFor="exp-summary"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Summary <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="exp-summary"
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

            <div className="sm:col-span-2">
              <label
                htmlFor="exp-focusAreas"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Focus Areas / Responsibilities (one per line)
              </label>
              <textarea
                id="exp-focusAreas"
                name="focusAreas"
                rows={4}
                placeholder="Shopify Liquid theme customization&#10;Responsive storefront interfaces"
                value={values.focusAreasText}
                onChange={(e) => {
                  setValues((prev) => ({
                    ...prev,
                    focusAreasText: e.target.value,
                  }));
                  clearFieldError("focusAreas");
                }}
                aria-invalid={Boolean(fieldErrors.focusAreas)}
                className={fieldClass("focusAreas")}
              />
              {fieldErrors.focusAreas && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {fieldErrors.focusAreas}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={values.isCurrent}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      isCurrent: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-white/20 bg-[#06070b] text-teal-400 focus:ring-2 focus:ring-teal-400"
                />
                <span>Current / Present role</span>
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
                  {formMode === "create"
                    ? "Create Experience"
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
            <span>Loading experience records...</span>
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
                  Failed to load experience
                </p>
                <p className="mt-1 text-xs text-rose-200/90">{loadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadExperience()}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white hover:border-teal-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0d1017] p-10 text-center">
          <Briefcase
            className="mx-auto h-8 w-8 text-slate-500"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-base font-semibold text-white">
            No experience records yet
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Add your first work experience or internship record.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Experience
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="font-mono text-xs text-slate-400">
            Showing {items.length}{" "}
            {items.length === 1 ? "experience record" : "experience records"}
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
                        {item.role}
                      </h2>
                      {item.isCurrent && (
                        <span className="rounded-full border border-teal-400/30 bg-teal-400/10 px-2.5 py-0.5 font-mono text-[10px] text-teal-300">
                          Current
                        </span>
                      )}
                      <span className="rounded-md border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 text-[11px] text-sky-300">
                        {item.type}
                      </span>
                      <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                        #{item.sortOrder}
                      </span>
                    </div>

                    <p className="text-sm font-medium text-slate-200">
                      {item.organization}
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

                {item.focusAreas.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {item.focusAreas.map((area) => (
                      <li
                        key={area}
                        className="rounded-md border border-white/[0.08] bg-[#06070b] px-2.5 py-1 text-[11px] text-slate-300"
                      >
                        {area}
                      </li>
                    ))}
                  </ul>
                )}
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
          aria-labelledby="delete-exp-title"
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
              id="delete-exp-title"
              className="font-display text-lg font-semibold text-white"
            >
              Delete Experience Record?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-white">
                {deleteTarget.role}
              </span>{" "}
              at {deleteTarget.organization}?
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
