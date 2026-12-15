import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NeuralBackdrop } from "@/components/layout/NeuralBackdrop";
import { ProjectDetailContent } from "@/components/projects/ProjectDetailContent";
import {
  getPublicProfile,
  getPublicProjectBySlug,
  getPublicProjects,
} from "@/lib/portfolio-data";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  const projects = await getPublicProjects();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found — Harshil Prajapati",
    };
  }

  return {
    title: `${project.title} — Harshil Prajapati`,
    description: project.summary,
    openGraph: {
      title: `${project.title} — ${project.subtitle}`,
      description: project.summary,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const [profile, project, allProjects] = await Promise.all([
    getPublicProfile(),
    getPublicProjectBySlug(slug),
    getPublicProjects(),
  ]);

  if (!project) {
    notFound();
  }

  const otherProjects = allProjects.filter(
    (item) => item.slug !== project.slug
  );

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <NeuralBackdrop />
      <CustomCursor />
      <Navbar profile={profile} />
      <main className="relative z-10">
        <ProjectDetailContent
          project={project}
          otherProjects={otherProjects}
        />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
