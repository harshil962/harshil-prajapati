import type { Metadata } from "next";
import { ContactPageContent } from "@/components/contact/ContactPageContent";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NeuralBackdrop } from "@/components/layout/NeuralBackdrop";
import { getPublicProfile } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "Contact — Harshil Prajapati | Shopify Developer & Web Developer",
  description:
    "Get in touch with Harshil Prajapati for Shopify development, web development, and web design opportunities via the contact form, LinkedIn, or GitHub.",
  openGraph: {
    title: "Contact — Harshil Prajapati",
    description:
      "Connect with Harshil Prajapati for Shopify development, web development, and web design collaborations.",
    type: "website",
  },
};

export default async function ContactPage() {
  const profile = await getPublicProfile();

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <NeuralBackdrop />
      <CustomCursor />
      <Navbar profile={profile} />
      <main className="relative z-10">
        <ContactPageContent profile={profile} />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
