import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { FlipHireProvider } from "@/lib/store";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Toast from "@/components/Toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FLIPHIRE — Stop Applying. Start Getting Discovered.",
  description:
    "India's reverse recruitment platform where verified companies discover candidates, evaluate compatibility, and apply directly to talent.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#080808] text-white min-h-screen flex flex-col antialiased selection:bg-[#F5C431] selection:text-[#080808]`}>
        <FlipHireProvider>
          <Suspense fallback={<div className="h-16 border-b border-[#262626] bg-[#080808]" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">
            <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center text-xs text-[#A0A0A0]">Loading...</div>}>
              {children}
            </Suspense>
          </main>
          <Toast />
          <Footer />
        </FlipHireProvider>
      </body>
    </html>
  );
}
