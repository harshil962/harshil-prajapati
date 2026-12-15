"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FolderPlus,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import {
  formatZodErrors,
  skillCategorySchema,
  skillSchema,
} from "@/lib/validations/admin";

interface SkillRecord {
  id: string;
  name: string;
  sortOrder: number;
  categoryId: string;
}

interface SkillCategoryRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  sortOrder: number;
  skills: SkillRecord[];
}

interface CategoryFormValues {
  title: string;
  slug: string;
  description: string;
  sortOrder: string;
}

interface SkillFormValues {
  name: string;
  categoryId: string;
  sortOrder: string;
}

const EMPTY_CATEGORY_FORM: CategoryFormValues = {
  title: "",
  slug: "",
  description: "",
  sortOrder: "0",
};

const EMPTY_SKILL_FORM: SkillFormValues = {
  name: "",
  categoryId: "",
  sortOrder: "0",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type DeleteTarget =
  | { kind: "category"; item: SkillCategoryRecord }
  | { kind: "skill"; item: SkillRecord; categoryTitle: string };

export function SkillsManager() {
  const router = useRouter();
  const categoryFormRef = useRef<HTMLFormElement | null>(null);
  const skillFormRef = useRef<HTMLFormElement | null>(null);

  const [categories, setCategories] = useState<SkillCategoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  // Category Form State
  const [categoryFormMode, setCategoryFormMode] = useState<
    "create" | "edit" | null
  >(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null
  );
  const [categoryValues, setCategoryValues] =
    useState<CategoryFormValues>(EMPTY_CATEGORY_FORM);
  const [categorySlugTouched, setCategorySlugTouched] = useState(false);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [categorySaveError, setCategorySaveError] = useState<string | null>(
    null
  );
  const [categoryFieldErrors, setCategoryFieldErrors] = useState<
    Record<string, string>
  >({});

  // Skill Form State
  const [skillFormMode, setSkillFormMode] = useState<"create" | "edit" | null>(
    null
  );
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillValues, setSkillValues] =
    useState<SkillFormValues>(EMPTY_SKILL_FORM);
  const [isSavingSkill, setIsSavingSkill] = useState(false);
  const [skillSaveError, setSkillSaveError] = useState<string | null>(null);
  const [skillFieldErrors, setSkillFieldErrors] = useState<
    Record<string, string>
  >({});

  // Delete Dialog State
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const redirectToLogin = useCallback(() => {
    router.push("/admin/login?next=/admin/skills");
    router.refresh();
  }, [router]);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await fetch("/api/admin/skills/categories", {
        method: "GET",
        cache: "no-store",
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        categories?: SkillCategoryRecord[];
        error?: string;
      } | null;

      if (!response.ok || !Array.isArray(payload?.categories)) {
        setLoadError(payload?.error ?? "Unable to load skill categories.");
        return;
      }

      setCategories(payload.categories);
    } catch {
      setLoadError("Network error while loading skills. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [redirectToLogin]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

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

  const totalSkillsCount = categories.reduce(
    (sum, cat) => sum + cat.skills.length,
    0
  );

  // Category Handlers
  const openCreateCategory = () => {
    setSkillFormMode(null);
    setCategoryFormMode("create");
    setEditingCategoryId(null);
    setCategoryValues({
      ...EMPTY_CATEGORY_FORM,
      sortOrder: String(categories.length),
    });
    setCategorySlugTouched(false);
    setCategoryFieldErrors({});
    setCategorySaveError(null);
    setBannerSuccess(null);
    setTimeout(() => {
      categoryFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  const openEditCategory = (cat: SkillCategoryRecord) => {
    setSkillFormMode(null);
    setCategoryFormMode("edit");
    setEditingCategoryId(cat.id);
    setCategoryValues({
      title: cat.title,
      slug: cat.slug,
      description: cat.description,
      sortOrder: String(cat.sortOrder),
    });
    setCategorySlugTouched(true);
    setCategoryFieldErrors({});
    setCategorySaveError(null);
    setBannerSuccess(null);
    setTimeout(() => {
      categoryFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  const handleCategorySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSavingCategory || !categoryFormMode) return;

    setCategorySaveError(null);
    setBannerSuccess(null);
    setCategoryFieldErrors({});

    const parsedSortOrder = Number(categoryValues.sortOrder);
    if (
      categoryValues.sortOrder.trim() === "" ||
      Number.isNaN(parsedSortOrder) ||
      !Number.isInteger(parsedSortOrder)
    ) {
      setCategoryFieldErrors({
        sortOrder: "Sort order must be a whole number.",
      });
      setCategorySaveError("Please fix the highlighted validation errors.");
      return;
    }

    const parsed = skillCategorySchema.safeParse({
      title: categoryValues.title,
      slug: categoryValues.slug,
      description: categoryValues.description,
      sortOrder: parsedSortOrder,
    });

    if (!parsed.success) {
      setCategoryFieldErrors(formatZodErrors(parsed.error));
      setCategorySaveError("Please fix the highlighted validation errors.");
      return;
    }

    setIsSavingCategory(true);

    try {
      const endpoint =
        categoryFormMode === "create"
          ? "/api/admin/skills/categories"
          : `/api/admin/skills/categories/${editingCategoryId}`;
      const method = categoryFormMode === "create" ? "POST" : "PUT";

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
        category?: { title: string };
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || !payload?.category) {
        if (payload?.fieldErrors) {
          setCategoryFieldErrors(payload.fieldErrors);
        }
        if (response.status === 409) {
          setCategoryFieldErrors((prev) => ({
            ...prev,
            slug:
              payload?.error ??
              "A category with this slug already exists. Choose a unique slug.",
          }));
        }
        setCategorySaveError(payload?.error ?? "Unable to save category.");
        return;
      }

      const savedTitle = payload.category.title;
      setCategoryFormMode(null);
      setEditingCategoryId(null);
      setCategoryFieldErrors({});
      setBannerSuccess(
        categoryFormMode === "create"
          ? `Category "${savedTitle}" created successfully.`
          : `Category "${savedTitle}" updated successfully.`
      );
      await loadCategories();
      router.refresh();
    } catch {
      setCategorySaveError(
        "Network error while saving category. Your input has been preserved."
      );
    } finally {
      setIsSavingCategory(false);
    }
  };

  // Skill Handlers
  const openCreateSkill = (preselectedCategoryId?: string) => {
    setCategoryFormMode(null);
    const defaultCategoryId =
      preselectedCategoryId ?? categories[0]?.id ?? "";
    const targetCat = categories.find((c) => c.id === defaultCategoryId);

    setSkillFormMode("create");
    setEditingSkillId(null);
    setSkillValues({
      name: "",
      categoryId: defaultCategoryId,
      sortOrder: String(targetCat ? targetCat.skills.length : 0),
    });
    setSkillFieldErrors({});
    setSkillSaveError(null);
    setBannerSuccess(null);
    setTimeout(() => {
      skillFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  const openEditSkill = (skill: SkillRecord) => {
    setCategoryFormMode(null);
    setSkillFormMode("edit");
    setEditingSkillId(skill.id);
    setSkillValues({
      name: skill.name,
      categoryId: skill.categoryId,
      sortOrder: String(skill.sortOrder),
    });
    setSkillFieldErrors({});
    setSkillSaveError(null);
    setBannerSuccess(null);
    setTimeout(() => {
      skillFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  const handleSkillSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSavingSkill || !skillFormMode) return;

    setSkillSaveError(null);
    setBannerSuccess(null);
    setSkillFieldErrors({});

    const parsedSortOrder = Number(skillValues.sortOrder);
    if (
      skillValues.sortOrder.trim() === "" ||
      Number.isNaN(parsedSortOrder) ||
      !Number.isInteger(parsedSortOrder)
    ) {
      setSkillFieldErrors({ sortOrder: "Sort order must be a whole number." });
      setSkillSaveError("Please fix the highlighted validation errors.");
      return;
    }

    const parsed = skillSchema.safeParse({
      name: skillValues.name,
      categoryId: skillValues.categoryId,
      sortOrder: parsedSortOrder,
    });

    if (!parsed.success) {
      setSkillFieldErrors(formatZodErrors(parsed.error));
      setSkillSaveError("Please fix the highlighted validation errors.");
      return;
    }

    setIsSavingSkill(true);

    try {
      const endpoint =
        skillFormMode === "create"
          ? "/api/admin/skills"
          : `/api/admin/skills/${editingSkillId}`;
      const method = skillFormMode === "create" ? "POST" : "PUT";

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
        skill?: { name: string };
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || !payload?.skill) {
        if (payload?.fieldErrors) {
          setSkillFieldErrors(payload.fieldErrors);
        }
        if (response.status === 409) {
          setSkillFieldErrors((prev) => ({
            ...prev,
            name:
              payload?.error ??
              "This skill already exists in the selected category.",
          }));
        }
        setSkillSaveError(payload?.error ?? "Unable to save skill.");
        return;
      }

      const savedName = payload.skill.name;
      setSkillFormMode(null);
      setEditingSkillId(null);
      setSkillFieldErrors({});
      setBannerSuccess(
        skillFormMode === "create"
          ? `Skill "${savedName}" created successfully.`
          : `Skill "${savedName}" updated successfully.`
      );
      await loadCategories();
      router.refresh();
    } catch {
      setSkillSaveError(
        "Network error while saving skill. Your input has been preserved."
      );
    } finally {
      setIsSavingSkill(false);
    }
  };

  // Delete Handler
  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);
    setDeleteError(null);
    setBannerSuccess(null);

    try {
      const endpoint =
        deleteTarget.kind === "category"
          ? `/api/admin/skills/categories/${deleteTarget.item.id}`
          : `/api/admin/skills/${deleteTarget.item.id}`;

      const response = await fetch(endpoint, { method: "DELETE" });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!response.ok) {
        if (deleteTarget.kind === "category" && response.status === 409) {
          setDeleteError(
            payload?.error ??
              "Cannot delete this category because skills still belong to it. Reassign or remove its skills first."
          );
          return;
        }
        setDeleteError(
          payload?.error ??
            `Unable to delete ${deleteTarget.kind === "category" ? "category" : "skill"}.`
        );
        return;
      }

      const label =
        deleteTarget.kind === "category"
          ? `Category "${deleteTarget.item.title}"`
          : `Skill "${deleteTarget.item.name}"`;

      if (
        deleteTarget.kind === "category" &&
        editingCategoryId === deleteTarget.item.id
      ) {
        setCategoryFormMode(null);
        setEditingCategoryId(null);
      }
      if (
        deleteTarget.kind === "skill" &&
        editingSkillId === deleteTarget.item.id
      ) {
        setSkillFormMode(null);
        setEditingSkillId(null);
      }

      setDeleteTarget(null);
      setBannerSuccess(`${label} deleted successfully.`);
      await loadCategories();
      router.refresh();
    } catch {
      setDeleteError("Network error while deleting. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const inputBase =
    "w-full rounded-xl border bg-[#06070b] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400/70";

  const catFieldClass = (key: string) =>
    `${inputBase} ${
      categoryFieldErrors[key]
        ? "border-rose-400/60 focus:border-rose-400"
        : "border-white/10 focus:border-teal-400/60"
    }`;

  const skillFieldClass = (key: string) =>
    `${inputBase} ${
      skillFieldErrors[key]
        ? "border-rose-400/60 focus:border-rose-400"
        : "border-white/10 focus:border-teal-400/60"
    }`;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            Skills & Categories
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Organize skill categories and manage technical skills grouped by
            category.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadCategories()}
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
            onClick={openCreateCategory}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-teal-400/40 hover:bg-teal-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            New Category
          </button>

          <button
            type="button"
            onClick={() => openCreateSkill()}
            disabled={categories.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Skill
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

      {/* Category Create / Edit Form */}
      {categoryFormMode && (
        <form
          ref={categoryFormRef}
          onSubmit={handleCategorySubmit}
          noValidate
          className="rounded-2xl border border-teal-400/25 bg-[#0d1017] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                {categoryFormMode === "create"
                  ? "Create Skill Category"
                  : "Edit Skill Category"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Categories group related technical skills on the portfolio.
              </p>
            </div>
            <button
              type="button"
              onClick={() => !isSavingCategory && setCategoryFormMode(null)}
              disabled={isSavingCategory}
              aria-label="Close category form"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {categorySaveError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{categorySaveError}</span>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cat-title"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Category Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="cat-title"
                name="title"
                type="text"
                required
                value={categoryValues.title}
                onChange={(e) => {
                  const next = e.target.value;
                  setCategoryValues((prev) => ({
                    ...prev,
                    title: next,
                    slug:
                      categoryFormMode === "create" && !categorySlugTouched
                        ? slugify(next)
                        : prev.slug,
                  }));
                  setCategoryFieldErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.title;
                    if (categoryFormMode === "create" && !categorySlugTouched) {
                      delete copy.slug;
                    }
                    return copy;
                  });
                }}
                aria-invalid={Boolean(categoryFieldErrors.title)}
                className={catFieldClass("title")}
              />
              {categoryFieldErrors.title && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {categoryFieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cat-slug"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Slug <span className="text-rose-400">*</span>
              </label>
              <input
                id="cat-slug"
                name="slug"
                type="text"
                required
                value={categoryValues.slug}
                onChange={(e) => {
                  setCategorySlugTouched(true);
                  setCategoryValues((prev) => ({
                    ...prev,
                    slug: e.target.value,
                  }));
                  setCategoryFieldErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.slug;
                    return copy;
                  });
                }}
                aria-invalid={Boolean(categoryFieldErrors.slug)}
                className={`${catFieldClass("slug")} font-mono`}
              />
              {categoryFieldErrors.slug && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {categoryFieldErrors.slug}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="cat-description"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="cat-description"
                name="description"
                rows={2}
                required
                value={categoryValues.description}
                onChange={(e) => {
                  setCategoryValues((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }));
                  setCategoryFieldErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.description;
                    return copy;
                  });
                }}
                aria-invalid={Boolean(categoryFieldErrors.description)}
                className={catFieldClass("description")}
              />
              {categoryFieldErrors.description && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {categoryFieldErrors.description}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cat-sortOrder"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Sort Order
              </label>
              <input
                id="cat-sortOrder"
                name="sortOrder"
                type="number"
                min={0}
                max={10000}
                step={1}
                value={categoryValues.sortOrder}
                onChange={(e) => {
                  setCategoryValues((prev) => ({
                    ...prev,
                    sortOrder: e.target.value,
                  }));
                  setCategoryFieldErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.sortOrder;
                    return copy;
                  });
                }}
                aria-invalid={Boolean(categoryFieldErrors.sortOrder)}
                className={catFieldClass("sortOrder")}
              />
              {categoryFieldErrors.sortOrder && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {categoryFieldErrors.sortOrder}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={() => setCategoryFormMode(null)}
              disabled={isSavingCategory}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSavingCategory}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 disabled:opacity-60"
            >
              {isSavingCategory ? (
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
                  {categoryFormMode === "create"
                    ? "Create Category"
                    : "Save Category"}
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Skill Create / Edit Form */}
      {skillFormMode && (
        <form
          ref={skillFormRef}
          onSubmit={handleSkillSubmit}
          noValidate
          className="rounded-2xl border border-sky-400/25 bg-[#0d1017] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                {skillFormMode === "create" ? "Create Skill" : "Edit Skill"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Assign the skill to a category and set its display order.
              </p>
            </div>
            <button
              type="button"
              onClick={() => !isSavingSkill && setSkillFormMode(null)}
              disabled={isSavingSkill}
              aria-label="Close skill form"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {skillSaveError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{skillSaveError}</span>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="skill-name"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Skill Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="skill-name"
                name="name"
                type="text"
                required
                value={skillValues.name}
                onChange={(e) => {
                  setSkillValues((prev) => ({ ...prev, name: e.target.value }));
                  setSkillFieldErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.name;
                    return copy;
                  });
                }}
                aria-invalid={Boolean(skillFieldErrors.name)}
                className={skillFieldClass("name")}
              />
              {skillFieldErrors.name && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {skillFieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="skill-categoryId"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Category <span className="text-rose-400">*</span>
              </label>
              <select
                id="skill-categoryId"
                name="categoryId"
                required
                value={skillValues.categoryId}
                onChange={(e) => {
                  setSkillValues((prev) => ({
                    ...prev,
                    categoryId: e.target.value,
                  }));
                  setSkillFieldErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.categoryId;
                    return copy;
                  });
                }}
                aria-invalid={Boolean(skillFieldErrors.categoryId)}
                className={skillFieldClass("categoryId")}
              >
                <option value="">Select category...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.title}
                  </option>
                ))}
              </select>
              {skillFieldErrors.categoryId && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {skillFieldErrors.categoryId}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="skill-sortOrder"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Sort Order
              </label>
              <input
                id="skill-sortOrder"
                name="sortOrder"
                type="number"
                min={0}
                max={10000}
                step={1}
                value={skillValues.sortOrder}
                onChange={(e) => {
                  setSkillValues((prev) => ({
                    ...prev,
                    sortOrder: e.target.value,
                  }));
                  setSkillFieldErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.sortOrder;
                    return copy;
                  });
                }}
                aria-invalid={Boolean(skillFieldErrors.sortOrder)}
                className={skillFieldClass("sortOrder")}
              />
              {skillFieldErrors.sortOrder && (
                <p className="mt-1.5 text-xs text-rose-300">
                  {skillFieldErrors.sortOrder}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={() => setSkillFormMode(null)}
              disabled={isSavingSkill}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSavingSkill}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 disabled:opacity-60"
            >
              {isSavingSkill ? (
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
                  {skillFormMode === "create" ? "Create Skill" : "Save Skill"}
                </>
              )}
            </button>
          </div>
        </form>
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
            <span>Loading skill categories and skills...</span>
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
                  Failed to load skills
                </p>
                <p className="mt-1 text-xs text-rose-200/90">{loadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadCategories()}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white hover:border-teal-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0d1017] p-10 text-center">
          <Wrench
            className="mx-auto h-8 w-8 text-slate-500"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-base font-semibold text-white">
            No skill categories yet
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Create a skill category first before adding skills.
          </p>
          <button
            type="button"
            onClick={openCreateCategory}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            New Category
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="font-mono text-xs text-slate-400">
            {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"} ·{" "}
            {totalSkillsCount} {totalSkillsCount === 1 ? "skill" : "skills"}
          </p>

          <div className="space-y-5">
            {categories.map((category) => (
              <section
                key={category.id}
                className="rounded-2xl border border-white/[0.08] bg-[#0d1017] p-5 sm:p-6"
              >
                <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-white">
                        {category.title}
                      </h2>
                      <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                        /{category.slug}
                      </span>
                      <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                        #{category.sortOrder}
                      </span>
                      <span className="rounded-full border border-teal-400/25 bg-teal-400/10 px-2.5 py-0.5 font-mono text-[11px] text-teal-300">
                        {category.skills.length}{" "}
                        {category.skills.length === 1 ? "skill" : "skills"}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400">
                      {category.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openCreateSkill(category.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-teal-400/30 bg-teal-400/10 px-3 py-1.5 text-xs font-medium text-teal-200 transition-colors hover:border-teal-400/50 hover:bg-teal-400/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      Add Skill
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditCategory(category)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteTarget({ kind: "category", item: category });
                        setDeleteError(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition-colors hover:border-rose-400/50 hover:bg-rose-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>

                {category.skills.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No skills assigned to this category yet.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {category.skills.map((skill) => (
                      <div
                        key={skill.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#06070b] px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {skill.name}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500">
                            Order #{skill.sortOrder}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditSkill(skill)}
                            aria-label={`Edit ${skill.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 hover:border-teal-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTarget({
                                kind: "skill",
                                item: skill,
                                categoryTitle: category.title,
                              });
                              setDeleteError(null);
                            }}
                            aria-label={`Delete ${skill.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-400/25 bg-rose-500/10 text-rose-200 hover:border-rose-400/50 hover:bg-rose-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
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
          aria-labelledby="delete-skill-dialog-title"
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
              id="delete-skill-dialog-title"
              className="font-display text-lg font-semibold text-white"
            >
              {deleteTarget.kind === "category"
                ? "Delete Skill Category?"
                : "Delete Skill?"}
            </h2>

            {deleteTarget.kind === "category" ? (
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Are you sure you want to delete category{" "}
                <span className="font-semibold text-white">
                  {deleteTarget.item.title}
                </span>
                ?{" "}
                {deleteTarget.item.skills.length > 0 && (
                  <span className="text-amber-300">
                    Note: This category currently has{" "}
                    {deleteTarget.item.skills.length}{" "}
                    {deleteTarget.item.skills.length === 1 ? "skill" : "skills"}
                    . The API requires reassigning or removing all skills before
                    deleting a category.
                  </span>
                )}
              </p>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-white">
                  {deleteTarget.item.name}
                </span>{" "}
                from {deleteTarget.categoryTitle}?
              </p>
            )}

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
