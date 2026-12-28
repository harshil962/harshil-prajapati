import "server-only";

import { cache } from "react";
import { prisma } from "@/db/prisma";
import {
  CERTIFICATIONS,
  EDUCATION_ITEMS,
  EXPERIENCE_ITEMS,
  PROFILE_INFO,
  SELECTED_PROJECTS,
  SKILL_CATEGORIES,
} from "@/data/portfolio";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  PortfolioProject,
  ProfileInfo,
  ProjectStatus,
  SkillCategory,
} from "@/types/portfolio";

export interface PortfolioBundle {
  profile: ProfileInfo;
  projects: PortfolioProject[];
  skillCategories: SkillCategory[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
}

function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function logDatabaseFallback(scope: string): void {
  console.warn(
    `[portfolio-data] Database unavailable for "${scope}"; falling back to static portfolio data.`
  );
}

function mapProjectRow(row: {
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
}): PortfolioProject {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    status: row.status as ProjectStatus,
    category: row.category,
    summary: row.summary,
    highlights: row.highlights,
    technologies: row.technologies,
    ...(row.githubUrl ? { githubUrl: row.githubUrl } : {}),
    ...(row.liveUrl ? { liveUrl: row.liveUrl } : {}),
  };
}

export const getPublicProfile = cache(async (): Promise<ProfileInfo> => {
  if (!isDatabaseConfigured()) {
    return PROFILE_INFO;
  }

  try {
    const profile = await prisma.siteProfile.findUnique({
      where: { id: "default" },
    });

    if (!profile) {
      return PROFILE_INFO;
    }

    return {
      name: profile.fullName,
      monogram: profile.monogram,
      role: profile.role,
      headline: profile.headline,
      bio: profile.bio,
      githubUrl: profile.githubUrl,
      linkedinUrl: profile.linkedinUrl,
      repoUrl: profile.repoUrl,
    };
  } catch {
    logDatabaseFallback("profile");
    return PROFILE_INFO;
  }
});

export const getPublicProjects = cache(
  async (featuredOnly = false): Promise<PortfolioProject[]> => {
    if (!isDatabaseConfigured()) {
      return SELECTED_PROJECTS;
    }

    try {
      const rows = await prisma.project.findMany({
        where: featuredOnly ? { featured: true } : undefined,
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });

      const databaseProjects = rows.map(mapProjectRow);
      const databaseSlugs = new Set(databaseProjects.map((project) => project.slug));
      const staticProjects = SELECTED_PROJECTS.filter(
        (project) => !databaseSlugs.has(project.slug)
      );
      return [...databaseProjects, ...staticProjects];
    } catch {
      logDatabaseFallback("projects");
      return SELECTED_PROJECTS;
    }
  }
);

export const getPublicProjectBySlug = cache(
  async (slug: string): Promise<PortfolioProject | null> => {
    if (!isDatabaseConfigured()) {
      return SELECTED_PROJECTS.find((item) => item.slug === slug) ?? null;
    }

    try {
      const row = await prisma.project.findUnique({
        where: { slug },
      });

      if (!row) {
        return SELECTED_PROJECTS.find((item) => item.slug === slug) ?? null;
      }

      return mapProjectRow(row);
    } catch {
      logDatabaseFallback(`project:${slug}`);
      return SELECTED_PROJECTS.find((item) => item.slug === slug) ?? null;
    }
  }
);

export const getPublicSkillCategories = cache(
  async (): Promise<SkillCategory[]> => {
    if (!isDatabaseConfigured()) {
      return SKILL_CATEGORIES;
    }

    try {
      const categories = await prisma.skillCategory.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
          skills: {
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          },
        },
      });

      return categories.map((category) => ({
        id: category.slug || category.id,
        title: category.title,
        description: category.description,
        skills: category.skills.map((skill) => skill.name),
      }));
    } catch {
      logDatabaseFallback("skillCategories");
      return SKILL_CATEGORIES;
    }
  }
);

export const getPublicExperience = cache(
  async (): Promise<ExperienceItem[]> => {
    if (!isDatabaseConfigured()) {
      return EXPERIENCE_ITEMS;
    }

    try {
      const rows = await prisma.experience.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });

      return rows.map((row) => ({
        id: row.id,
        role: row.role,
        organization: row.organization,
        ...(row.location ? { location: row.location } : {}),
        period: row.period,
        isCurrent: row.isCurrent,
        type: row.type,
        summary: row.summary,
        focusAreas: row.focusAreas,
      }));
    } catch {
      logDatabaseFallback("experience");
      return EXPERIENCE_ITEMS;
    }
  }
);

export const getPublicEducation = cache(async (): Promise<EducationItem[]> => {
  if (!isDatabaseConfigured()) {
    return EDUCATION_ITEMS;
  }

  try {
    const rows = await prisma.education.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    return rows.map((row) => ({
      id: row.id,
      degree: row.degree,
      institution: row.institution,
      ...(row.location ? { location: row.location } : {}),
      completionYear: row.period,
      summary: row.summary,
    }));
  } catch {
    logDatabaseFallback("education");
    return EDUCATION_ITEMS;
  }
});

export const getPublicCertifications = cache(
  async (): Promise<CertificationItem[]> => {
    if (!isDatabaseConfigured()) {
      return CERTIFICATIONS;
    }

    try {
      const rows = await prisma.certification.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });

      return rows.map((row) => ({
        id: row.id,
        title: row.title,
        issuer: row.issuer,
        ...(row.credentialId ? { credentialId: row.credentialId } : {}),
      }));
    } catch {
      logDatabaseFallback("certifications");
      return CERTIFICATIONS;
    }
  }
);

export const getPortfolioBundle = cache(async (): Promise<PortfolioBundle> => {
  const [
    profile,
    projects,
    skillCategories,
    experience,
    education,
    certifications,
  ] = await Promise.all([
    getPublicProfile(),
    getPublicProjects(),
    getPublicSkillCategories(),
    getPublicExperience(),
    getPublicEducation(),
    getPublicCertifications(),
  ]);

  return {
    profile,
    projects,
    skillCategories,
    experience,
    education,
    certifications,
  };
});
