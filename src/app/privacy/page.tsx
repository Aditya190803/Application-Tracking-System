'use client'

import { SiteFooter } from '@/components/layout'

export default function PrivacyPolicyPage() {
    return (
        <div className="bg-background">
            {/* Content */}
            <main className="mx-auto max-w-3xl px-5 pb-20 pt-10 sm:px-6">
                <div className="mb-12">
                    <h1 className="mb-4 text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground">
                        Privacy Policy
                    </h1>
                    <p className="text-[17px] text-muted-foreground">
                        Last updated: January 25, 2026
                    </p>
                </div>

                <div className="space-y-10">
                    <section className="border-t border-border pt-8">
                        <h2 className="mb-4 text-2xl font-extrabold tracking-[-0.01em] text-foreground">
                            Overview
                        </h2>
                        <p className="text-[17px] leading-[1.7] text-foreground">
                            ATS (Application Tracking System) (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our resume analysis and cover letter generation service.
                        </p>
                    </section>

                    <section className="border-t border-border pt-8">
                        <h2 className="mb-4 text-2xl font-extrabold tracking-[-0.01em] text-foreground">
                            Information We Collect
                        </h2>
                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <h4 className="text-foreground font-bold">Account Information</h4>
                                <p className="text-[17px] leading-[1.7] text-muted-foreground">When you create an account, we collect your email address and display name to personalize your experience.</p>
                            </div>
                            <div className="space-y-2">
                                <h4 className="text-foreground font-bold">Resume Data</h4>
                                <p className="text-[17px] leading-[1.7] text-muted-foreground">We extract and store the text content of your resumes to provide analysis. We do not store the original PDF files.</p>
                            </div>
                            <div className="space-y-2">
                                <h4 className="text-foreground font-bold">Job Descriptions</h4>
                                <p className="text-[17px] leading-[1.7] text-muted-foreground">Job descriptions you provide are processed to generate insights but are not permanently stored in our database.</p>
                            </div>
                            <div className="space-y-2">
                                <h4 className="text-foreground font-bold">Generated Content</h4>
                                <p className="text-[17px] leading-[1.7] text-muted-foreground">Cover letters and analysis results are stored so you can access your history at any time.</p>
                            </div>
                        </div>
                    </section>

                    <section className="border-t border-border pt-8">
                        <h2 className="mb-4 text-2xl font-extrabold tracking-[-0.01em] text-foreground">
                            Data Security
                        </h2>
                        <p className="text-[17px] leading-[1.7] text-foreground mb-6">
                            We implement industry-standard security measures to protect your personal information:
                        </p>
                        <ul className="space-y-3">
                            {[
                                'All data is encrypted in transit using TLS 1.3',
                                'Sensitive data is encrypted at rest',
                                'Regular security audits and updates',
                                'Strict access controls for our team'
                            ].map((item, i) => (
                                <li key={i} className="flex items-start gap-3 text-[17px] leading-[1.7] text-muted-foreground">
                                    <div className="mt-3 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-signal" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </main>

            <SiteFooter />
        </div>
    )
}
