import type { Metadata } from "next";
import { AboutPageContent } from "@/components/about/AboutPageContent";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NeuralBackdrop } from "@/components/layout/NeuralBackdrop";
import {
  getPublicEducation,
  getPublicExperience,
  getPublicProfile,
  getPublicSkillCategories,
} from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "About — Harshil Prajapati | Shopify & Frontend Developer",
  description:
    "Learn about Harshil Prajapati — Shopify Frontend Developer Intern at Binary Tech Pvt Ltd, BCA graduate from Shreyarth University (2023–2026), skilled in Shopify Liquid, frontend development, Python, Django, REST API integration, and AI development tools.",
  openGraph: {
    title: "About — Harshil Prajapati | Shopify & Frontend Developer",
    description:
      "Shopify & Frontend Developer with experience in Shopify Liquid, modern React/Next.js, Python, Django, basic REST API integration, and AI-assisted development tools.",
    type: "profile",
  },
};

export default async function AboutPage() {
  const [profile, skillCategories, education, experience] = await Promise.all([
    getPublicProfile(),
    getPublicSkillCategories(),
    getPublicEducation(),
    getPublicExperience(),
  ]);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <NeuralBackdrop />
      <CustomCursor />
      <Navbar profile={profile} />
      <main className="relative z-10">
        <AboutPageContent
          profile={profile}
          skillCategories={skillCategories}
          education={education}
          experience={experience}
        />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
