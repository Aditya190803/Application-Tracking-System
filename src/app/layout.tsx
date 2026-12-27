import "./globals.css";

import { StackProvider, StackTheme } from "@stackframe/stack";
import type { Metadata } from "next";
import { Fira_Code, Onest } from "next/font/google";
import { Suspense } from "react";

import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { TopNav } from "@/components/layout";
import { ToastProvider } from "@/components/ui/toast";
import { stackServerApp } from "@/stack/server";

const fontSans = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
  display: "swap",
});

const fontMono = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ATS: Put your resume and the job side by side",
  description: "See which keywords in a job posting your resume covers, which it misses, and what to change first. Then write the cover letter and a tailored resume from the same scan.",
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
