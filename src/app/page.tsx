import { AboutSection } from "@/components/home/AboutSection";
import { ContactSection } from "@/components/home/ContactSection";
import { ExperienceSection } from "@/components/home/ExperienceSection";
import { HeroSection } from "@/components/home/HeroSection";
import { ProjectsSection } from "@/components/home/ProjectsSection";
import { SkillsSection } from "@/components/home/SkillsSection";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NeuralBackdrop } from "@/components/layout/NeuralBackdrop";
import {
  getPublicEducation,
  getPublicExperience,
  getPublicProfile,
  getPublicProjects,
  getPublicSkillCategories,
} from "@/lib/portfolio-data";

export default async function Home() {
  const [profile, projects, skillCategories, experience, education] =
    await Promise.all([
      getPublicProfile(),
      getPublicProjects(true),
      getPublicSkillCategories(),
      getPublicExperience(),
      getPublicEducation(),
    ]);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <NeuralBackdrop />
      <CustomCursor />
      <Navbar profile={profile} />
      <main className="relative z-10">
        <HeroSection profile={profile} />
        <AboutSection />
        <ProjectsSection projects={projects} />
        <SkillsSection categories={skillCategories} />
        <ExperienceSection experience={experience} education={education} />
        <ContactSection profile={profile} />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
