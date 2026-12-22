import type { Metadata } from "next";
import { AIWorkflowPageContent } from "@/components/ai/AIWorkflowPageContent";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NeuralBackdrop } from "@/components/layout/NeuralBackdrop";
import { getPublicProfile } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "AI Development Workflow — Harshil Prajapati",
  description:
    "How Harshil Prajapati uses AI-assisted development to plan, build, debug, and verify real Shopify and frontend projects while staying in control of the code.",
  openGraph: {
    title: "AI Development Workflow — Harshil Prajapati",
    description:
      "A practical AI-assisted workflow for real Shopify and frontend development.",
    type: "website",
  },
};

export default async function AIWorkflowPage() {
  const profile = await getPublicProfile();

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <NeuralBackdrop />
      <CustomCursor />
      <Navbar profile={profile} />
      <main className="relative z-10">
        <AIWorkflowPageContent />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
