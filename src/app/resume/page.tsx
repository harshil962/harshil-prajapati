import type { Metadata } from "next";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NeuralBackdrop } from "@/components/layout/NeuralBackdrop";
import { ResumePageContent } from "@/components/resume/ResumePageContent";
import { getPortfolioBundle } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "Resume — Harshil Prajapati | Shopify Developer & Web Developer",
  description:
    "Resume of Harshil Prajapati: Shopify Frontend Developer Intern at Binary Tech Pvt Ltd, Bachelor of Computer Applications (BCA) from Shreyarth University, projects, technical skills, and certifications.",
  openGraph: {
    title: "Resume — Harshil Prajapati",
    description:
      "Shopify Developer, Web Developer & Web Designer — experience, education (BCA), projects, skills, and certifications.",
    type: "profile",
  },
};

export default async function ResumePage() {
  const bundle = await getPortfolioBundle();

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <NeuralBackdrop />
      <CustomCursor />
      <Navbar profile={bundle.profile} />
      <main className="relative z-10">
        <ResumePageContent
          profile={bundle.profile}
          projects={bundle.projects}
          skillCategories={bundle.skillCategories}
          experience={bundle.experience}
          education={bundle.education}
          certifications={bundle.certifications}
        />
      </main>
      <Footer profile={bundle.profile} />
    </div>
  );
}
