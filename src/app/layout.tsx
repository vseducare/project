import type { Metadata } from "next";
import "./globals.css";
import AppProviders from "@/components/AppProviders";

export const metadata: Metadata = {
  title: "VS Educare | Focused Learning for School Success",
  description: "Small batches, clear concepts, and a teacher who knows every student by name. For Classes 6–12 across CBSE, ICSE & international boards.",
  icons: {
    icon: '/images/logo.jpg',
    apple: '/images/logo.jpg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-[#F7F3EB] text-[#2D1C12] antialiased selection:bg-[#C8521A] selection:text-white font-sans">
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
