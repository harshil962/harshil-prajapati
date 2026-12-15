import type { Metadata } from "next";
import { BlogManager } from "@/components/admin/BlogManager";

export const metadata: Metadata = {
  title: "Blog | Admin — Harshil Prajapati",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminBlogPage() {
  return <BlogManager />;
}
