import type { Metadata } from "next";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NeuralBackdrop } from "@/components/layout/NeuralBackdrop";
import { ShopifyDevelopmentContent } from "@/components/shopify/ShopifyDevelopmentContent";
import { getPublicProfile } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "Shopify Theme Development — Harshil Prajapati",
  description:
    "How Shopify Liquid, HTML, CSS and JavaScript work together to implement practical storefront changes in an existing Shopify theme.",
};

export default async function ShopifyDevelopmentPage() {
  const profile = await getPublicProfile();

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <NeuralBackdrop />
      <CustomCursor />
      <Navbar profile={profile} />
      <main className="relative z-10">
        <ShopifyDevelopmentContent />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
