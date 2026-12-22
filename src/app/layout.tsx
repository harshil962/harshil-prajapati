import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { getPublicProfile } from "@/lib/portfolio-data";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublicProfile();

  return {
    title: `${profile.name} — ${profile.role}`,
    icons: {
      icon: [{ url: "/favicon.svg?v=3", type: "image/svg+xml" }],
      shortcut: ["/favicon.svg?v=3"],
      apple: ["/favicon.svg?v=3"],
    },
    description: `Personal portfolio of ${profile.name} — ${profile.role}. ${profile.headline}`,
    keywords: [
      profile.name,
      "Shopify Developer",
      "Web Developer",
      "Web Designer",
      "Next.js",
      "Shopify Liquid",
    ],
    authors: [{ name: profile.name, url: profile.githubUrl }],
    openGraph: {
      title: `${profile.name} — ${profile.role}`,
      description: profile.headline,
      type: "website",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} min-h-screen bg-background text-foreground antialiased`}
      >
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
