export interface AdminNavItem {
  label: string;
  href: string;
  description: string;
  icon:
    | "overview"
    | "profile"
    | "projects"
    | "skills"
    | "experience"
    | "education"
    | "certifications"
    | "messages"
    | "blog";
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    description: "Workspace summary and quick navigation shortcuts.",
    icon: "overview",
  },
  {
    label: "Profile",
    href: "/admin/profile",
    description: "Manage headline, bio, social links, and resume URL.",
    icon: "profile",
  },
  {
    label: "Projects",
    href: "/admin/projects",
    description: "Add, edit, reorder, and feature portfolio projects.",
    icon: "projects",
  },
  {
    label: "Skills",
    href: "/admin/skills",
    description: "Organize skill categories and technical competencies.",
    icon: "skills",
  },
  {
    label: "Experience",
    href: "/admin/experience",
    description: "Maintain work experience and internship milestones.",
    icon: "experience",
  },
  {
    label: "Education",
    href: "/admin/education",
    description: "Update academic qualifications and university details.",
    icon: "education",
  },
  {
    label: "Certifications",
    href: "/admin/certifications",
    description: "Manage verified certifications and credential IDs.",
    icon: "certifications",
  },
  {
    label: "Messages",
    href: "/admin/messages",
    description: "Review contact form submissions and read status.",
    icon: "messages",
  },
  {
    label: "Blog",
    href: "/admin/blog",
    description: "Draft, publish, and manage technical articles.",
    icon: "blog",
  },
];
