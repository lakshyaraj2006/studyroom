import SEO from "@/components/seo.component";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ArrowRight, BookOpen, FileText, Mail, Shield, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";

const sections = [
  {
    id: "accounts",
    title: "1. Eligibility & Account Responsibility",
    icon: <UserCheck className="w-4 h-4 text-primary" />,
    paragraphs: [
      "By creating an account or accessing StudyRoom, you agree to provide accurate registration information and maintain only authorized access to your credentials.",
      "You are responsible for safeguarding your password, email verification codes, and room invitation links. Never share one-time codes or private invite URLs with third parties.",
    ],
  },
  {
    id: "conduct",
    title: "2. Acceptable Use & Study Etiquette",
    icon: <BookOpen className="w-4 h-4 text-cyan-500" />,
    paragraphs: [
      "StudyRoom is built for focused learning, academic collaboration, and constructive peer support. Harassment, hate speech, spamming, impersonation, or sharing malicious links is strictly prohibited.",
      "Respect the atmosphere of each room—observe quiet focus expectations in silent rooms and keep discussions relevant to the room's stated topics.",
    ],
  },
  {
    id: "moderation",
    title: "3. Room Hosts & Moderation",
    icon: <Shield className="w-4 h-4 text-violet-500" />,
    paragraphs: [
      "Room creators act as hosts and may configure room visibility (Public or Private), manage invitations, update room details, remove disruptive participants, or block users with a stated reason.",
      "Hosts may also edit room topics or delete rooms they own. StudyRoom reserves the right to remove content or suspend accounts that violate platform rules.",
    ],
  },
  {
    id: "content",
    title: "4. User Content & Ownership",
    icon: <FileText className="w-4 h-4 text-emerald-500" />,
    paragraphs: [
      "You retain ownership of the discussion messages, study notes, and images you upload to StudyRoom. By posting content in a room, you grant StudyRoom permission to store, display, and broadcast that content to authorized room participants.",
      "Only share materials, code snippets, or media that you have the right to share.",
    ],
  },
  {
    id: "availability",
    title: "5. Service Availability & Liability",
    icon: <AlertTriangle className="w-4 h-4 text-amber-500" />,
    paragraphs: [
      "StudyRoom is provided on an \"as-is\" and \"as-available\" basis. While we strive for reliable real-time messaging and uptime, we do not guarantee uninterrupted or error-free service.",
      "We may update features, APIs, or these Terms of Use as StudyRoom evolves. Continued use of the platform after updates constitutes acceptance of the revised terms.",
    ],
  },
];

export default function TermsOfUsePage() {
  return (
    <div className="min-h-screen bg-studio-mesh relative overflow-hidden">
      <SEO
        title="Terms of Use - StudyRoom"
        description="Read the Terms of Use governing accounts, study rooms, moderation, and acceptable conduct on StudyRoom."
        keywords="terms of use, terms and conditions, studyroom rules, acceptable use"
      />
      <div className="absolute inset-0 bg-dot-matrix opacity-35 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-10">
        {/* Header */}
        <div className="glass-surface rounded-3xl p-7 sm:p-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
              <FileText className="w-3.5 h-3.5" />
              Platform Agreement
            </span>
            <span className="text-xs font-mono text-muted-foreground">
              Last Updated: December 2026
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            Terms of <span className="text-gradient-studio">Use</span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
            These Terms of Use outline the rules, responsibilities, and community standards for participating in public and private spaces on StudyRoom.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Quick Navigation */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <Card className="glass-surface rounded-3xl">
              <CardContent className="p-5 space-y-3">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Sections
                </h2>
                <nav className="space-y-1">
                  {sections.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition"
                    >
                      {s.icon}
                      <span>{s.title}</span>
                    </a>
                  ))}
                </nav>
              </CardContent>
            </Card>

            <Card className="glass-surface rounded-3xl">
              <CardContent className="p-5 space-y-3">
                <h3 className="font-display text-base font-bold text-foreground">
                  Your Privacy Matters
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  See how we store credentials, handle media uploads, and protect your data.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <Button asChild variant="outline" className="rounded-full justify-between cursor-pointer">
                    <Link to="/privacy">
                      <span>Read Privacy Policy</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="rounded-full justify-start text-xs text-primary">
                    <Link to="/contact">
                      <Mail className="w-3.5 h-3.5 mr-2" />
                      Report an Issue
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Terms Sections */}
          <div className="lg:col-span-8 space-y-5">
            {sections.map((section) => (
              <Card key={section.id} id={section.id} className="glass-surface rounded-3xl scroll-mt-24">
                <CardContent className="p-6 sm:p-7 space-y-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-muted/80">
                      {section.icon}
                    </div>
                    <h2 className="font-display text-xl font-bold text-foreground">
                      {section.title}
                    </h2>
                  </div>

                  <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                    {section.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Contact Block */}
            <Card className="glass-surface rounded-3xl">
              <CardContent className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-foreground">
                    6. Questions About These Terms
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Reach our team anytime at{" "}
                    <a href="mailto:admin.studyroom@gmail.com" className="text-primary font-mono hover:underline">
                      admin.studyroom@gmail.com
                    </a>
                    .
                  </p>
                </div>
                <Button asChild className="rounded-full bg-gradient-to-r from-primary to-violet-600 text-white shrink-0">
                  <Link to="/contact">Contact Support</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
