'use client'

import { SiteFooter } from '@/components/layout'

export default function ContactPage() {
    return (
        <div className="bg-background">
            {/* Content */}
            <main className="mx-auto max-w-3xl px-5 pb-20 pt-10 sm:px-6">
                <div className="mb-12">
                    <h1 className="mb-4 text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground">
                        Contact Support
                    </h1>
                    <p className="max-w-[34em] text-[19px] leading-relaxed text-muted-foreground">
                        Have a question, feedback, or need help? Our team is ready to assist you in forging your career path.
                    </p>
                </div>

                {/* Contact Cards */}
                <div className="mb-16 grid gap-6 md:grid-cols-2">
                    <div className="rounded-[18px] bg-card p-7">
                        <h3 className="mb-2 text-xl font-bold text-foreground">Email Support</h3>
                        <p className="mb-4 text-[17px] leading-relaxed text-muted-foreground">
                            For general inquiries, technical support, or partnership requests.
                        </p>
                        <a
                            href="mailto:adityamer.work@gmail.com"
                            className="break-all text-lg font-bold underline underline-offset-4 hover:text-covered-foreground"
                        >
                            adityamer.work@gmail.com
                        </a>
                    </div>

                    <div className="rounded-[18px] bg-card p-7">
                        <h3 className="mb-2 text-xl font-bold text-foreground">Response Time</h3>
                        <p className="mb-4 text-[17px] leading-relaxed text-muted-foreground">
                            We typically respond to all inquiries within
                        </p>
                        <p className="text-3xl font-extrabold tracking-[-0.02em] text-foreground">24 to 48 hours</p>
                    </div>
                </div>

                {/* FAQ Section */}
                <div className="rounded-[18px] bg-ink p-7 text-ink-foreground sm:p-10">
                    <h2 className="mb-8 text-2xl font-extrabold tracking-[-0.01em]">Frequently Asked Questions</h2>
                    <div className="grid gap-8 md:grid-cols-2">
                        <div className="space-y-2">
                            <h4 className="text-lg font-bold text-ink-foreground">How do I delete my account?</h4>
                            <p className="text-[17px] leading-[1.7] text-ink-muted">
                                You can delete your account from the settings page. This will permanently remove all your data.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="text-lg font-bold text-ink-foreground">Is my resume data secure?</h4>
                            <p className="text-[17px] leading-[1.7] text-ink-muted">
                                Yes, we use industry-standard encryption and security practices to protect your data.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="text-lg font-bold text-ink-foreground">Can I export my cover letters?</h4>
                            <p className="text-[17px] leading-[1.7] text-ink-muted">
                                Yes, you can copy or download any generated cover letter directly from the app.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="text-lg font-bold text-ink-foreground">How accurate is the AI analysis?</h4>
                            <p className="text-[17px] leading-[1.7] text-ink-muted">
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
