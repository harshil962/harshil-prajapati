import type { Metadata } from "next";
import { EducationManager } from "@/components/admin/EducationManager";

export const metadata: Metadata = {
  title: "Education | Admin — Harshil Prajapati",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminEducationPage() {
  return <EducationManager />;
}
