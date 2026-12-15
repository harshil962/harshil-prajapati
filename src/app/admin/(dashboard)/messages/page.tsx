import type { Metadata } from "next";
import { MessagesManager } from "@/components/admin/MessagesManager";

export const metadata: Metadata = {
  title: "Messages | Admin — Harshil Prajapati",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminMessagesPage() {
  return <MessagesManager />;
}
