import type { Metadata } from "next";
import { ProfileForm } from "@/components/admin/ProfileForm";

export const metadata: Metadata = {
  title: "Profile | Admin — Harshil Prajapati",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminProfilePage() {
  return <ProfileForm />;
}
