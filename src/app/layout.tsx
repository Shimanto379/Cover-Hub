import type { Metadata } from "next";
import { fontVariablesClass } from "@/lib/fonts";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { I18nProvider } from "@/components/providers/I18nProvider";
import { Navbar } from "@/components/layout/Navbar";
import { LeftSidebar } from "@/components/layout/LeftSidebar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cover Hub — A4 Cover Pages in English & Bengali",
  description:
    "Create, customize, save, and export print-ready A4 academic and professional cover pages in English and Bengali.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontVariablesClass} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <I18nProvider>
            <LeftSidebar />
            <div className="flex min-h-screen flex-1 flex-col md:pl-16">
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
