import type { Metadata } from "next";
import { ExperiencePageContent } from "@/components/experience/ExperiencePageContent";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NeuralBackdrop } from "@/components/layout/NeuralBackdrop";
import {
  getPublicEducation,
  getPublicExperience,
  getPublicProfile,
} from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "Experience & Education — Harshil Prajapati",
  description:
    "Chronological education and internship timeline of Harshil Prajapati: Bachelor of Computer Applications (BCA) at Shreyarth University (June 2023 – May 2026) and Shopify Frontend Developer Intern at Binary Tech Pvt Ltd (September 2026 – Present).",
  openGraph: {
    title: "Experience & Education — Harshil Prajapati",
    description:
      "Shopify Frontend Developer Intern at Binary Tech Pvt Ltd and BCA graduate from Shreyarth University, Ahmedabad.",
    type: "profile",
  },
};

export default async function ExperiencePage() {
  const [profile, experience, education] = await Promise.all([
    getPublicProfile(),
    getPublicExperience(),
    getPublicEducation(),
  ]);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <NeuralBackdrop />
      <CustomCursor />
      <Navbar profile={profile} />
      <main className="relative z-10">
        <ExperiencePageContent
          experience={experience}
          education={education}
        />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
