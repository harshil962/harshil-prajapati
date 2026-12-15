import { z } from "zod";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeLocalAssetPath(
  value: string,
  allowedPrefixes: readonly string[]
): boolean {
  if (!value.startsWith("/") || value.startsWith("//")) {
    return false;
  }
  if (value.includes("\\") || value.includes("\0") || value.includes("..")) {
    return false;
  }

  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return false;
  }

  if (decoded.includes("..") || decoded.includes("\\") || decoded.includes("\0")) {
    return false;
  }

  return allowedPrefixes.some((prefix) => value.startsWith(prefix));
}

function createSafeUrlSchema(
  label: string,
  allowedLocalPrefixes: readonly string[] = []
) {
  return z
    .string()
    .trim()
    .max(500, `${label} must be 500 characters or fewer.`)
    .refine(
      (val) =>
        isSafeHttpUrl(val) ||
        (allowedLocalPrefixes.length > 0 &&
          isSafeLocalAssetPath(val, allowedLocalPrefixes)),
      {
        message:
          allowedLocalPrefixes.length > 0
            ? `${label} must be an http(s) URL or a safe path under ${allowedLocalPrefixes.join(" or ")}.`
            : `${label} must be a valid http:// or https:// URL.`,
      }
    );
}

function optionalNullableString(maxLength: number, label: string) {
  return z
    .union([z.string().trim().max(maxLength, `${label} is too long.`), z.null()])
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      if (val === null || val === "") return null;
      return val;
    });
}

function optionalNullableSafeUrl(
  label: string,
  allowedLocalPrefixes: readonly string[] = []
) {
  const safeSchema = createSafeUrlSchema(label, allowedLocalPrefixes);
  return z
    .union([z.string().trim(), z.null()])
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      if (val === null || val === "") return null;
      return val;
    })
    .refine(
      (val) => {
        if (val === undefined || val === null) return true;
        return safeSchema.safeParse(val).success;
      },
      {
        message:
          allowedLocalPrefixes.length > 0
            ? `${label} must be an http(s) URL or a safe path under ${allowedLocalPrefixes.join(" or ")}.`
            : `${label} must be a valid http:// or https:// URL.`,
      }
    );
}

const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(100, "Slug must be 100 characters or fewer.")
  .regex(
    SLUG_REGEX,
    "Slug may contain only lowercase letters, numbers, and hyphens."
  );

const nonEmptyStringArray = (itemLabel: string, maxItems = 30, maxLen = 300) =>
  z
    .array(
      z
        .string()
        .trim()
        .min(1, `${itemLabel} cannot be empty.`)
        .max(maxLen, `${itemLabel} must be ${maxLen} characters or fewer.`)
    )
    .max(maxItems, `At most ${maxItems} items are allowed.`);

const sortOrderSchema = z
  .number()
  .int("Sort order must be an integer.")
  .min(0, "Sort order must be 0 or greater.")
  .max(10000, "Sort order is too large.");

// 1. SiteProfile
export const siteProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  monogram: z.string().trim().min(1).max(10),
  role: z.string().trim().min(2).max(160),
  headline: z.string().trim().min(5).max(300),
  bio: z.string().trim().min(10).max(2000),
  githubUrl: createSafeUrlSchema("GitHub URL"),
  linkedinUrl: createSafeUrlSchema("LinkedIn URL"),
  repoUrl: createSafeUrlSchema("Repository URL"),
  resumeUrl: optionalNullableSafeUrl("Resume URL", ["/resume/"]),
});

// 2. Project
export const projectSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().min(2).max(200),
  status: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(2000),
  highlights: nonEmptyStringArray("Highlight", 20, 400),
  technologies: nonEmptyStringArray("Technology", 30, 80),
  githubUrl: optionalNullableSafeUrl("GitHub URL"),
  liveUrl: optionalNullableSafeUrl("Live URL"),
  coverImage: optionalNullableSafeUrl("Cover image", ["/images/"]),
  screenshots: z
    .array(createSafeUrlSchema("Screenshot", ["/images/"]))
    .max(20, "At most 20 screenshots are allowed.")
    .default([]),
  featured: z.boolean().default(true),
  sortOrder: sortOrderSchema.default(0),
});

export const projectUpdateSchema = projectSchema.partial();

// 3. SkillCategory
export const skillCategorySchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(4).max(400),
  sortOrder: sortOrderSchema.default(0),
});

export const skillCategoryUpdateSchema = skillCategorySchema.partial();

// 4. Skill
export const skillSchema = z.object({
  name: z.string().trim().min(1).max(100),
  categoryId: z.string().trim().min(1, "Category is required.").max(64),
  sortOrder: sortOrderSchema.default(0),
});

export const skillUpdateSchema = skillSchema.partial();

// 5. Experience
export const experienceSchema = z.object({
  role: z.string().trim().min(2).max(140),
  organization: z.string().trim().min(2).max(140),
  location: optionalNullableString(120, "Location"),
  period: z.string().trim().min(2).max(100),
  isCurrent: z.boolean().default(false),
  type: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(2000),
  focusAreas: nonEmptyStringArray("Focus area", 20, 400),
  sortOrder: sortOrderSchema.default(0),
});

export const experienceUpdateSchema = experienceSchema.partial();

// 6. Education
export const educationSchema = z.object({
  degree: z.string().trim().min(2).max(160),
  institution: z.string().trim().min(2).max(160),
  location: optionalNullableString(120, "Location"),
  period: z.string().trim().min(2).max(100),
  summary: z.string().trim().min(10).max(2000),
  sortOrder: sortOrderSchema.default(0),
});

export const educationUpdateSchema = educationSchema.partial();

// 7. Certification
export const certificationSchema = z.object({
  title: z.string().trim().min(2).max(200),
  issuer: z.string().trim().min(2).max(160),
  credentialId: optionalNullableString(120, "Credential ID"),
  sortOrder: sortOrderSchema.default(0),
});

export const certificationUpdateSchema = certificationSchema.partial();

// 8. BlogPost (authorId is always derived from authenticated AdminSession)
const optionalNullableDate = z
  .union([
    z
      .string()
      .trim()
      .refine((val) => !Number.isNaN(Date.parse(val)), {
        message: "Published date must be a valid ISO date string.",
      })
      .transform((val) => new Date(val)),
    z.date(),
    z.null(),
  ])
  .optional()
  .transform((val) => (val === undefined ? undefined : val));

export const blogPostSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3).max(200),
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20).max(50000),
  coverImage: optionalNullableSafeUrl("Cover image", ["/images/"]),
  tags: nonEmptyStringArray("Tag", 15, 50).default([]),
  published: z.boolean().default(false),
  publishedAt: optionalNullableDate,
});

export const blogPostUpdateSchema = blogPostSchema.partial();

// 9. ContactMessage status update
export const contactMessageUpdateSchema = z.object({
  isRead: z.boolean(),
});

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
