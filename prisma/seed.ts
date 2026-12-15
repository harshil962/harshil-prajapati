import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  CERTIFICATIONS,
  EDUCATION_ITEMS,
  EXPERIENCE_ITEMS,
  PROFILE_INFO,
  SELECTED_PROJECTS,
  SKILL_CATEGORIES,
} from "../src/data/portfolio.ts";

const prisma = new PrismaClient();

async function main() {
  // 1. AdminUser (only when explicitly configured via env; never use defaults)
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();

  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.upsert({
      where: { email: adminEmail },
      update: {
        name: PROFILE_INFO.name,
      },
      create: {
        email: adminEmail,
        passwordHash,
        name: PROFILE_INFO.name,
      },
    });
    console.log("Seeded AdminUser (credentials from environment).");
  } else {
    console.log(
      "Skipped AdminUser seed (ADMIN_EMAIL or ADMIN_PASSWORD not set)."
    );
  }

  // 2. SiteProfile (singleton "default")
  await prisma.siteProfile.upsert({
    where: { id: "default" },
    update: {
      fullName: PROFILE_INFO.name,
      monogram: PROFILE_INFO.monogram,
      role: PROFILE_INFO.role,
      headline: PROFILE_INFO.headline,
      bio: PROFILE_INFO.bio,
      githubUrl: PROFILE_INFO.githubUrl,
      linkedinUrl: PROFILE_INFO.linkedinUrl,
      repoUrl: PROFILE_INFO.repoUrl,
    },
    create: {
      id: "default",
      fullName: PROFILE_INFO.name,
      monogram: PROFILE_INFO.monogram,
      role: PROFILE_INFO.role,
      headline: PROFILE_INFO.headline,
      bio: PROFILE_INFO.bio,
      githubUrl: PROFILE_INFO.githubUrl,
      linkedinUrl: PROFILE_INFO.linkedinUrl,
      repoUrl: PROFILE_INFO.repoUrl,
      resumeUrl: null,
    },
  });

  // 3. Projects
  for (const [index, project] of SELECTED_PROJECTS.entries()) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: {
        title: project.title,
        subtitle: project.subtitle,
        status: project.status,
        category: project.category,
        summary: project.summary,
        highlights: project.highlights,
        technologies: project.technologies,
        githubUrl: project.githubUrl ?? null,
        liveUrl: project.liveUrl ?? null,
        sortOrder: index,
      },
      create: {
        slug: project.slug,
        title: project.title,
        subtitle: project.subtitle,
        status: project.status,
        category: project.category,
        summary: project.summary,
        highlights: project.highlights,
        technologies: project.technologies,
        githubUrl: project.githubUrl ?? null,
        liveUrl: project.liveUrl ?? null,
        coverImage: null,
        screenshots: [],
        featured: true,
        sortOrder: index,
      },
    });
  }

  // 4. Skill Categories & Skills
  for (const [catIndex, category] of SKILL_CATEGORIES.entries()) {
    const savedCategory = await prisma.skillCategory.upsert({
      where: { slug: category.id },
      update: {
        title: category.title,
        description: category.description,
        sortOrder: catIndex,
      },
      create: {
        slug: category.id,
        title: category.title,
        description: category.description,
        sortOrder: catIndex,
      },
    });

    for (const [skillIndex, skillName] of category.skills.entries()) {
      await prisma.skill.upsert({
        where: {
          categoryId_name: {
            categoryId: savedCategory.id,
            name: skillName,
          },
        },
        update: {
          sortOrder: skillIndex,
        },
        create: {
          categoryId: savedCategory.id,
          name: skillName,
          sortOrder: skillIndex,
        },
      });
    }
  }

  // 5. Experience
  for (const [index, exp] of EXPERIENCE_ITEMS.entries()) {
    await prisma.experience.upsert({
      where: { id: exp.id },
      update: {
        role: exp.role,
        organization: exp.organization,
        location: exp.location ?? null,
        period: exp.period,
        isCurrent: exp.isCurrent,
        type: exp.type,
        summary: exp.summary,
        focusAreas: exp.focusAreas,
        sortOrder: index,
      },
      create: {
        id: exp.id,
        role: exp.role,
        organization: exp.organization,
        location: exp.location ?? null,
        period: exp.period,
        isCurrent: exp.isCurrent,
        type: exp.type,
        summary: exp.summary,
        focusAreas: exp.focusAreas,
        sortOrder: index,
      },
    });
  }

  // 6. Education
  for (const [index, edu] of EDUCATION_ITEMS.entries()) {
    await prisma.education.upsert({
      where: { id: edu.id },
      update: {
        degree: edu.degree,
        institution: edu.institution,
        location: edu.location ?? null,
        period: edu.completionYear,
        summary: edu.summary,
        sortOrder: index,
      },
      create: {
        id: edu.id,
        degree: edu.degree,
        institution: edu.institution,
        location: edu.location ?? null,
        period: edu.completionYear,
        summary: edu.summary,
        sortOrder: index,
      },
    });
  }

  // 7. Certifications
  for (const [index, cert] of CERTIFICATIONS.entries()) {
    await prisma.certification.upsert({
      where: { id: cert.id },
      update: {
        title: cert.title,
        issuer: cert.issuer,
        credentialId: cert.credentialId ?? null,
        sortOrder: index,
      },
      create: {
        id: cert.id,
        title: cert.title,
        issuer: cert.issuer,
        credentialId: cert.credentialId ?? null,
        sortOrder: index,
      },
    });
  }

  console.log("Portfolio database seed completed.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
