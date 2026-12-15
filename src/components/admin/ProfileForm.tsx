"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
} from "lucide-react";
import { formatZodErrors, siteProfileSchema } from "@/lib/validations/admin";

interface ProfileRecord {
  id: string;
  fullName: string;
  monogram: string;
  role: string;
  headline: string;
  bio: string;
  githubUrl: string;
  linkedinUrl: string;
  repoUrl: string;
  resumeUrl: string | null;
  updatedAt?: string;
}

interface ProfileFormValues {
  fullName: string;
  monogram: string;
  role: string;
  headline: string;
  bio: string;
  githubUrl: string;
  linkedinUrl: string;
  repoUrl: string;
  resumeUrl: string;
}

const EMPTY_VALUES: ProfileFormValues = {
  fullName: "",
  monogram: "",
  role: "",
  headline: "",
  bio: "",
  githubUrl: "",
  linkedinUrl: "",
  repoUrl: "",
  resumeUrl: "",
};

function toFormValues(profile: ProfileRecord): ProfileFormValues {
  return {
    fullName: profile.fullName ?? "",
    monogram: profile.monogram ?? "",
    role: profile.role ?? "",
    headline: profile.headline ?? "",
    bio: profile.bio ?? "",
    githubUrl: profile.githubUrl ?? "",
    linkedinUrl: profile.linkedinUrl ?? "",
    repoUrl: profile.repoUrl ?? "",
    resumeUrl: profile.resumeUrl ?? "",
  };
}

export function ProfileForm() {
  const router = useRouter();
  const [values, setValues] = useState<ProfileFormValues>(EMPTY_VALUES);
  const [initialValues, setInitialValues] =
    useState<ProfileFormValues>(EMPTY_VALUES);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isDirty = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(initialValues),
    [values, initialValues]
  );

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await fetch("/api/admin/profile", {
        method: "GET",
        cache: "no-store",
      });

      if (response.status === 401) {
        router.push("/admin/login?next=/admin/profile");
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        profile?: ProfileRecord;
        error?: string;
      } | null;

      if (!response.ok || !payload?.profile) {
        setLoadError(
          payload?.error ?? "Unable to load profile data from the server."
        );
        return;
      }

      const nextValues = toFormValues(payload.profile);
      setValues(nextValues);
      setInitialValues(nextValues);
    } catch {
      setLoadError("Network error while loading profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handleFieldChange = (field: keyof ProfileFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setSaveSuccess(null);
    setSaveError(null);
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleReset = () => {
    setValues(initialValues);
    setFieldErrors({});
    setSaveError(null);
    setSaveSuccess(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    setSaveError(null);
    setSaveSuccess(null);
    setFieldErrors({});

    const payloadToValidate = {
      fullName: values.fullName,
      monogram: values.monogram,
      role: values.role,
      headline: values.headline,
      bio: values.bio,
      githubUrl: values.githubUrl,
      linkedinUrl: values.linkedinUrl,
      repoUrl: values.repoUrl,
      resumeUrl: values.resumeUrl.trim() === "" ? null : values.resumeUrl.trim(),
    };

    const parsed = siteProfileSchema.safeParse(payloadToValidate);
    if (!parsed.success) {
      setFieldErrors(formatZodErrors(parsed.error));
      setSaveError("Please fix the highlighted validation errors.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (response.status === 401) {
        router.push("/admin/login?next=/admin/profile");
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        profile?: ProfileRecord;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || !payload?.profile) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setSaveError(payload?.error ?? "Unable to save profile changes.");
        return;
      }

      const savedValues = toFormValues(payload.profile);
      setValues(savedValues);
      setInitialValues(savedValues);
      setSaveSuccess("Profile updated successfully.");
      router.refresh();
    } catch {
      setSaveError(
        "Network error while saving changes. Your edits have been preserved."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-6 sm:p-8"
      >
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <Loader2
            className="h-4 w-4 animate-spin text-teal-400"
            aria-hidden="true"
          />
          <span>Loading profile settings...</span>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold text-white">Failed to load profile</p>
              <p className="mt-1 text-xs text-rose-200/90">{loadError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadProfile()}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-teal-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const inputBase =
    "w-full rounded-xl border bg-[#06070b] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400/70";

  const fieldClass = (name: keyof ProfileFormValues) =>
    `${inputBase} ${
      fieldErrors[name]
        ? "border-rose-400/60 focus:border-rose-400"
        : "border-white/10 focus:border-teal-400/60"
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            Site Profile
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Update your public identity, headline, bio, and verified external
            links.
          </p>
        </div>

        {isDirty && (
          <span className="inline-flex items-center self-start rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-xs text-amber-300">
            Unsaved changes
          </span>
        )}
      </div>

      {saveError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{saveError}</span>
        </div>
      )}

      {saveSuccess && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-xl border border-teal-400/35 bg-teal-500/10 px-4 py-3 text-sm text-teal-200"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* Identity Section */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5 sm:p-6">
        <h2 className="font-display text-base font-semibold text-white">
          Identity & Bio
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Displayed in the hero, navigation, and About sections.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-fullName"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Full Name <span className="text-rose-400">*</span>
            </label>
            <input
              id="profile-fullName"
              name="fullName"
              type="text"
              required
              value={values.fullName}
              onChange={(e) => handleFieldChange("fullName", e.target.value)}
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={
                fieldErrors.fullName ? "profile-fullName-error" : undefined
              }
              className={fieldClass("fullName")}
            />
            {fieldErrors.fullName && (
              <p
                id="profile-fullName-error"
                className="mt-1.5 text-xs text-rose-300"
              >
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-monogram"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Monogram <span className="text-rose-400">*</span>
            </label>
            <input
              id="profile-monogram"
              name="monogram"
              type="text"
              required
              maxLength={10}
              value={values.monogram}
              onChange={(e) => handleFieldChange("monogram", e.target.value)}
              aria-invalid={Boolean(fieldErrors.monogram)}
              aria-describedby={
                fieldErrors.monogram ? "profile-monogram-error" : undefined
              }
              className={fieldClass("monogram")}
            />
            {fieldErrors.monogram && (
              <p
                id="profile-monogram-error"
                className="mt-1.5 text-xs text-rose-300"
              >
                {fieldErrors.monogram}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="profile-role"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Professional Role <span className="text-rose-400">*</span>
            </label>
            <input
              id="profile-role"
              name="role"
              type="text"
              required
              value={values.role}
              onChange={(e) => handleFieldChange("role", e.target.value)}
              aria-invalid={Boolean(fieldErrors.role)}
              aria-describedby={
                fieldErrors.role ? "profile-role-error" : undefined
              }
              className={fieldClass("role")}
            />
            {fieldErrors.role && (
              <p id="profile-role-error" className="mt-1.5 text-xs text-rose-300">
                {fieldErrors.role}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="profile-headline"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Headline <span className="text-rose-400">*</span>
            </label>
            <input
              id="profile-headline"
              name="headline"
              type="text"
              required
              value={values.headline}
              onChange={(e) => handleFieldChange("headline", e.target.value)}
              aria-invalid={Boolean(fieldErrors.headline)}
              aria-describedby={
                fieldErrors.headline ? "profile-headline-error" : undefined
              }
              className={fieldClass("headline")}
            />
            {fieldErrors.headline && (
              <p
                id="profile-headline-error"
                className="mt-1.5 text-xs text-rose-300"
              >
                {fieldErrors.headline}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="profile-bio"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Bio <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="profile-bio"
              name="bio"
              rows={4}
              required
              value={values.bio}
              onChange={(e) => handleFieldChange("bio", e.target.value)}
              aria-invalid={Boolean(fieldErrors.bio)}
              aria-describedby={
                fieldErrors.bio ? "profile-bio-error" : undefined
              }
              className={fieldClass("bio")}
            />
            {fieldErrors.bio && (
              <p id="profile-bio-error" className="mt-1.5 text-xs text-rose-300">
                {fieldErrors.bio}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Links Section */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5 sm:p-6">
        <h2 className="font-display text-base font-semibold text-white">
          External Links & Resume
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          URLs must use http:// or https:// (Resume URL also accepts safe paths
          under /resume/).
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-githubUrl"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              GitHub URL <span className="text-rose-400">*</span>
            </label>
            <input
              id="profile-githubUrl"
              name="githubUrl"
              type="url"
              required
              placeholder="https://github.com/..."
              value={values.githubUrl}
              onChange={(e) => handleFieldChange("githubUrl", e.target.value)}
              aria-invalid={Boolean(fieldErrors.githubUrl)}
              aria-describedby={
                fieldErrors.githubUrl ? "profile-githubUrl-error" : undefined
              }
              className={fieldClass("githubUrl")}
            />
            {fieldErrors.githubUrl && (
              <p
                id="profile-githubUrl-error"
                className="mt-1.5 text-xs text-rose-300"
              >
                {fieldErrors.githubUrl}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-linkedinUrl"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              LinkedIn URL <span className="text-rose-400">*</span>
            </label>
            <input
              id="profile-linkedinUrl"
              name="linkedinUrl"
              type="url"
              required
              placeholder="https://www.linkedin.com/in/..."
              value={values.linkedinUrl}
              onChange={(e) => handleFieldChange("linkedinUrl", e.target.value)}
              aria-invalid={Boolean(fieldErrors.linkedinUrl)}
              aria-describedby={
                fieldErrors.linkedinUrl
                  ? "profile-linkedinUrl-error"
                  : undefined
              }
              className={fieldClass("linkedinUrl")}
            />
            {fieldErrors.linkedinUrl && (
              <p
                id="profile-linkedinUrl-error"
                className="mt-1.5 text-xs text-rose-300"
              >
                {fieldErrors.linkedinUrl}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-repoUrl"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Portfolio Repository URL <span className="text-rose-400">*</span>
            </label>
            <input
              id="profile-repoUrl"
              name="repoUrl"
              type="url"
              required
              placeholder="https://github.com/..."
              value={values.repoUrl}
              onChange={(e) => handleFieldChange("repoUrl", e.target.value)}
              aria-invalid={Boolean(fieldErrors.repoUrl)}
              aria-describedby={
                fieldErrors.repoUrl ? "profile-repoUrl-error" : undefined
              }
              className={fieldClass("repoUrl")}
            />
            {fieldErrors.repoUrl && (
              <p
                id="profile-repoUrl-error"
                className="mt-1.5 text-xs text-rose-300"
              >
                {fieldErrors.repoUrl}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-resumeUrl"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Resume URL{" "}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="profile-resumeUrl"
              name="resumeUrl"
              type="text"
              placeholder="/resume/harshil-prajapati.pdf or https://..."
              value={values.resumeUrl}
              onChange={(e) => handleFieldChange("resumeUrl", e.target.value)}
              aria-invalid={Boolean(fieldErrors.resumeUrl)}
              aria-describedby={
                fieldErrors.resumeUrl ? "profile-resumeUrl-error" : undefined
              }
              className={fieldClass("resumeUrl")}
            />
            {fieldErrors.resumeUrl && (
              <p
                id="profile-resumeUrl-error"
                className="mt-1.5 text-xs text-rose-300"
              >
                {fieldErrors.resumeUrl}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleReset}
          disabled={!isDirty || isSaving}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06070b] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save Changes
            </>
          )}
        </button>
      </div>
    </form>
  );
}
