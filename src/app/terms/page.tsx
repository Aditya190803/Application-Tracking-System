'use client'

import { SiteFooter } from '@/components/layout'

export default function TermsOfServicePage() {
    return (
        <div>
            {/* Content */}
            <main className="mx-auto max-w-[81rem] px-5 pb-20 pt-10 sm:px-6 lg:px-12 [&>*]:max-w-3xl">
                <div className="mb-12">
                    <h1 className="text-5xl md:text-7xl font-semibold text-foreground tracking-[-0.035em] mb-6">
                        Terms of <span className="text-muted-foreground">Service</span>
                    </h1>
                    <p className="text-[17px] text-muted-foreground">
                        Last updated: January 25, 2026
                    </p>
                </div>

                <div className="space-y-10">
                    <section className="border-t border-border pt-8">
                        <h2 className="mb-4 text-2xl font-semibold tracking-[-0.035em] text-foreground">
                            Acceptance of Terms
                        </h2>
                        <p className="text-[17px] leading-[1.7] text-foreground">
                            By accessing or using ATS (Application Tracking System) (&quot;the Service&quot;), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.
                        </p>
                    </section>

                    <section className="border-t border-border pt-8">
                        <h2 className="mb-4 text-2xl font-semibold tracking-[-0.035em] text-foreground">
                            User Responsibilities
                        </h2>
                        <div className="grid md:grid-cols-2 gap-8">
                            {[
                                { title: "Accuracy", desc: "Provide truthful information in your resume and profile." },
                                { title: "Lawful Use", desc: "Use the Service only for its intended career-related purposes." },
                                { title: "AI Review", desc: "Review and verify all AI-generated content before submission." },
                                { title: "Security", desc: "Maintain the confidentiality of your account credentials." }
                            ].map((item, i) => (
                                <div key={i} className="space-y-2">
                                    <h4 className="text-foreground font-semibold">{item.title}</h4>
                                    <p className="text-[17px] leading-[1.7] text-muted-foreground">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="border-t border-border pt-8">
                        <h2 className="mb-4 text-2xl font-semibold tracking-[-0.035em] text-foreground">
                            Disclaimers
                        </h2>
                        <div className="space-y-6">
                            <p className="text-[17px] leading-[1.7] text-foreground">
                                The Service is provided &quot;as is&quot; without warranties of any kind. We do not guarantee:
                            </p>
                            <ul className="space-y-3">
                                {[
                                    'Job placement or interview success',
                                    'Accuracy of AI-generated analysis',
                                    'Compatibility with all ATS systems',
                                    'Uninterrupted or error-free service'
                                ].map((item, i) => (
                                    <li key={i} className="flex items-start gap-3 text-[17px] leading-[1.7] text-muted-foreground">
                                        <div className="mt-3 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-signal" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>
                </div>
            </main>

            <SiteFooter />
        </div>
    )
}
