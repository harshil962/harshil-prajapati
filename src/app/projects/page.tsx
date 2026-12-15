import type { Metadata } from "next";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NeuralBackdrop } from "@/components/layout/NeuralBackdrop";
import { ProjectsPageContent } from "@/components/projects/ProjectsPageContent";
import { getPublicProfile, getPublicProjects } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "Projects — Harshil Prajapati | Shopify Developer & Web Developer",
  description:
    "Explore projects by Harshil Prajapati, including Metro Shoes (Shopify + Django REST + Supabase), Recently Viewed Products API, and Custom Shirt Studio.",
  openGraph: {
    title: "Projects — Harshil Prajapati",
    description:
      "Shopify storefront integrations, Django REST API services, and interactive product customization prototypes.",
    type: "website",
  },
};

export default async function ProjectsPage() {
  const [profile, projects] = await Promise.all([
    getPublicProfile(),
    getPublicProjects(),
  ]);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <NeuralBackdrop />
      <CustomCursor />
      <Navbar profile={profile} />
      <main className="relative z-10">
        <ProjectsPageContent projects={projects} />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
