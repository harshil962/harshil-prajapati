import type { Metadata } from "next";
import { CertificationsManager } from "@/components/admin/CertificationsManager";

export const metadata: Metadata = {
  title: "Certifications | Admin — Harshil Prajapati",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminCertificationsPage() {
  return <CertificationsManager />;
}
