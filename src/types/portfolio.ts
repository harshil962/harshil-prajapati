export type ProjectStatus =
  | "Implemented Integration"
  | "Backend Service"
  | "Interactive Prototype";

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  category: string;
  summary: string;
  highlights: string[];
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  skills: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location?: string;
  period: string;
  isCurrent: boolean;
  type: string;
  summary: string;
  focusAreas: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location?: string;
  completionYear: string;
  summary: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  credentialId?: string;
}

export interface ProfileInfo {
  name: string;
  monogram: string;
  role: string;
  headline: string;
  bio: string;
  githubUrl: string;
  linkedinUrl: string;
  repoUrl: string;
}
