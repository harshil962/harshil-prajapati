import type { Metadata } from "next";
import { ExperienceManager } from "@/components/admin/ExperienceManager";

export const metadata: Metadata = {
  title: "Experience | Admin — Harshil Prajapati",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminExperiencePage() {
  return <ExperienceManager />;
}
