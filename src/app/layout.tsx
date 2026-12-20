import "./globals.css";

import { StackProvider, StackTheme } from "@stackframe/stack";
import type { Metadata } from "next";
import { Fira_Code, Schibsted_Grotesk } from "next/font/google";
import { Suspense } from "react";

import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { TopNav } from "@/components/layout";
import { ToastProvider } from "@/components/ui/toast";
import { stackServerApp } from "@/stack/server";

const fontSans = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  display: "swap",
});

const fontMono = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ATS - Application Tracking System",
  description: "Optimize your resume with AI-powered analysis, keyword extraction, ATS compatibility scoring, and cover letter generation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fontSans.variable} ${fontMono.variable} font-sans antialiased`}
      >
        <ConvexClientProvider>
          <StackProvider app={stackServerApp}>
            <StackTheme>
              <ToastProvider>
                <div className="min-h-screen">
                  <Suspense fallback={null}>
                    <TopNav />
                    <main>{children}</main>
                  </Suspense>
                </div>
              </ToastProvider>
            </StackTheme>
          </StackProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
