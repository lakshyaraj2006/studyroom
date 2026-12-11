import { Mail, MapPin, Clock, Copy, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import SEO from "@/components/seo.component";
import ContactForm from "@/components/contact-form.component";

export default function ContactPage() {
    const [copied, setCopied] = useState(false);

    const copyEmail = () => {
        navigator.clipboard.writeText("admin.studyroom@gmail.com");
        setCopied(true);
        toast.success("Email copied to clipboard");
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen relative py-14 px-4 sm:px-6 bg-studio-mesh transition-colors duration-300 overflow-hidden flex flex-col items-center justify-center">
            <SEO
                title="Contact Us"
                description="Get in touch with the StudyRoom support team for general inquiries, feedback, or technical assistance."
                keywords="contact us, support, feedback, studyroom support, contact form"
            />

            <div className="absolute inset-0 bg-dot-matrix opacity-35 pointer-events-none" />

            <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10 items-start">
                {/* Contact Information Sidebar */}
                <div className="lg:col-span-5 flex flex-col space-y-6">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/25 bg-primary/8 text-primary text-xs font-semibold tracking-wide w-fit">
                            <span>Customer Support</span>
                        </div>
                        <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-tight">
                            Let&apos;s <span className="text-gradient-studio">Connect</span>
                        </h1>
                        <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                            Have questions about hosting rooms, inviting teammates, or need help with your account? Drop us a message and we&apos;ll reply promptly.
                        </p>
                    </div>

                    <div className="space-y-3.5 pt-2">
                        <div className="glass-surface rounded-2xl p-4 flex items-center justify-between gap-3">
                            <div className="flex items-start gap-3.5 min-w-0">
                                <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                                    <Mail size={18} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-sm font-semibold text-foreground">Email Us</h3>
                                    <a href="mailto:admin.studyroom@gmail.com" className="text-sm font-mono text-primary hover:underline block truncate mt-0.5">
                                        admin.studyroom@gmail.com
                                    </a>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={copyEmail}
                                className="h-9 w-9 rounded-xl border border-border/60 bg-background/70 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition cursor-pointer shrink-0"
                                title="Copy email"
                            >
                                {copied ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
                            </button>
                        </div>

                        <div className="glass-surface rounded-2xl p-4 flex items-start gap-3.5">
                            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 shrink-0">
                                <MapPin size={18} />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-foreground">Studio Location</h3>
                                <p className="text-sm text-muted-foreground mt-0.5">Bhubaneswar, Odisha, India</p>
                            </div>
                        </div>

                        <div className="glass-surface rounded-2xl p-4 flex items-start gap-3.5">
                            <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 shrink-0">
                                <Clock size={18} />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-foreground">Support Hours</h3>
                                <p className="text-sm text-muted-foreground mt-0.5">Mon – Fri · 9:00 AM – 6:00 PM IST</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contact Form Card Component */}
                <div className="lg:col-span-7">
                    <ContactForm />
                </div>
            </div>
        </div>
    );
}
