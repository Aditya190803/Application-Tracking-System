'use client'

import { SiteFooter } from '@/components/layout'

export default function ContactPage() {
    return (
        <div>
            {/* Content */}
            <main className="mx-auto max-w-[81rem] px-5 pb-20 pt-10 sm:px-6 lg:px-12 [&>*]:max-w-3xl">
                <div className="mb-12">
                    <h1 className="mb-4 text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground">
                        Contact
                    </h1>
                    <p className="max-w-[34em] text-[19px] leading-relaxed text-muted-foreground">
                        Send a question, a bug or an idea.
                    </p>
                </div>

                {/* Contact Cards */}
                <div className="mb-16 grid gap-6 md:grid-cols-2">
                    <div className="rounded-xl border border-border bg-card p-7">
                        <h3 className="mb-2 text-xl font-semibold text-foreground">Email</h3>
                        <p className="mb-4 text-[17px] leading-relaxed text-muted-foreground">
                            For questions, bugs and feature requests.
                        </p>
                        <a
                            href="mailto:adityamer.work@gmail.com"
                            className="break-all text-lg font-semibold underline underline-offset-4 hover:text-covered-foreground"
                        >
                            adityamer.work@gmail.com
                        </a>
                    </div>

                    <div className="rounded-xl border border-border bg-card p-7">
                        <h3 className="mb-2 text-xl font-semibold text-foreground">Reply time</h3>
                        <p className="mb-4 text-[17px] leading-relaxed text-muted-foreground">
                            You can expect a reply within
                        </p>
                        <p className="text-3xl font-semibold tracking-[-0.035em] text-foreground">24 to 48 hours</p>
                    </div>
                </div>

                {/* FAQ Section */}
                <div className="rounded-xl border border-border bg-card p-7 sm:p-10">
                    <h2 className="mb-8 text-2xl font-semibold tracking-[-0.035em]">Common questions</h2>
                    <div className="grid gap-8 md:grid-cols-2">
                        <div className="space-y-2">
                            <h4 className="text-lg font-semibold text-foreground">How do I delete my account?</h4>
                            <p className="text-[17px] leading-[1.7] text-muted-foreground">
                                You can delete your account from the settings page. This will permanently remove all your data.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="text-lg font-semibold text-foreground">Is my resume data secure?</h4>
                            <p className="text-[17px] leading-[1.7] text-muted-foreground">
                                Yes, we use industry-standard encryption and security practices to protect your data.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="text-lg font-semibold text-foreground">Can I export my cover letters?</h4>
                            <p className="text-[17px] leading-[1.7] text-muted-foreground">
                                Yes, you can copy or download any generated cover letter directly from the app.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="text-lg font-semibold text-foreground">How accurate is the AI analysis?</h4>
                            <p className="text-[17px] leading-[1.7] text-muted-foreground">
                                Our AI uses advanced models to provide insights, but we recommend human review for important decisions.
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <SiteFooter />
        </div>
    )
}
