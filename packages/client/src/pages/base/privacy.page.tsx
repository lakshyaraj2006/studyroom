import SEO from "@/components/seo.component";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Database, Eye, Lock, Mail, ShieldCheck, Trash2, Users } from "lucide-react";
import { Link } from "react-router-dom";

const sections = [
  {
    id: "collect",
    title: "1. Information We Collect",
    icon: <Database className="w-4 h-4 text-primary" />,
    points: [
      "Account & Profile Details: When you register, we collect your name, username, email address, unique handle, and optional bio.",
      "Media Uploads: Profile avatars, profile banners, and study room cover images you choose to upload are stored securely via Cloudinary.",
      "Study Room Activity: Rooms you create or join, topic tags, discussion messages, room invitations, and follower/following connections.",
      "Google OAuth (Optional): If you sign in with Google, we receive your verified email address, display name, and profile photo from Google.",
    ],
  },
  {
    id: "security",
    title: "2. Authentication, Security & Storage",
    icon: <Lock className="w-4 h-4 text-cyan-500" />,
    points: [
      "Passwords are hashed with Argon2 before storage and are never stored or logged in plain text.",
      "Session rotation uses short-lived JWT access tokens alongside HTTP-only refresh token cookies (`refreshtoken`).",
      "Email verification, password reset, and account deletion codes expire automatically after 8 hours.",
      "Browser storage may hold lightweight UI preferences such as your light/dark theme selection.",
    ],
  },
  {
    id: "usage",
    title: "3. How We Use Your Information",
    icon: <Eye className="w-4 h-4 text-violet-500" />,
    points: [
      "Deliver real-time study room discussions and live online presence indicators via Socket.io.",
      "Send essential transactional emails—account verification, password recovery, room invitations, moderation notices, and deletion confirmations.",
      "Protect accounts during registration and password resets by checking against weak or previously breached passwords without exposing raw credentials.",
      "Respond to inquiries submitted through the StudyRoom contact form.",
    ],
  },
  {
    id: "visibility",
    title: "4. Public vs. Private Visibility",
    icon: <Users className="w-4 h-4 text-emerald-500" />,
    points: [
      "User profiles (@handle, display name, bio, avatar, and follower counts) are viewable by other learners on the platform.",
      "Public study rooms and their discussion feeds are discoverable in the directory and visible to visitors.",
      "Private study rooms, member lists, and discussions are restricted exclusively to the room creator and invited/accepted members.",
    ],
  },
  {
    id: "deletion",
    title: "5. Data Control & Account Deletion",
    icon: <Trash2 className="w-4 h-4 text-rose-500" />,
    points: [
      "You can update your display name, handle, bio, avatar, banner, or email address anytime from your Profile Settings.",
      "You can permanently delete your account from Profile Settings after confirming an 8-character verification code sent to your email.",
      "Upon confirmed deletion, your personal details, password, uploaded profile media, and active sessions are permanently cleared.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-studio-mesh relative overflow-hidden">
      <SEO
        title="Privacy Policy - StudyRoom"
        description="Learn how StudyRoom collects, protects, and handles your account, profile, and study room discussion data."
        keywords="privacy policy, studyroom privacy, data protection, security"
      />
      <div className="absolute inset-0 bg-dot-matrix opacity-35 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-10">
        {/* Header */}
        <div className="glass-surface rounded-3xl p-7 sm:p-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Privacy & Data Protection
            </span>
            <span className="text-xs font-mono text-muted-foreground">
              Effective: December 2026
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            Privacy <span className="text-gradient-studio">Policy</span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
            Your focus space should respect your privacy. This policy explains clearly what data StudyRoom collects, how we keep your credentials secure, and the controls you have over your account.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Quick Navigation */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <Card className="glass-surface rounded-3xl">
              <CardContent className="p-5 space-y-3">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  On This Page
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
                  Related Legal Docs
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Review our community guidelines and platform rules in our Terms of Use.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <Button asChild variant="outline" className="rounded-full justify-between cursor-pointer">
                    <Link to="/terms">
                      <span>Read Terms of Use</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="rounded-full justify-start text-xs text-primary">
                    <Link to="/contact">
                      <Mail className="w-3.5 h-3.5 mr-2" />
                      Questions? Contact Support
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Policy Sections */}
          <div className="lg:col-span-8 space-y-5">
            {sections.map((section) => (
              <Card key={section.id} id={section.id} className="glass-surface rounded-3xl scroll-mt-24">
                <CardContent className="p-6 sm:p-7 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-muted/80">
                      {section.icon}
                    </div>
                    <h2 className="font-display text-xl font-bold text-foreground">
                      {section.title}
                    </h2>
                  </div>

                  <ul className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                    {section.points.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}

            {/* Contact Block */}
            <Card className="glass-surface rounded-3xl">
              <CardContent className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-foreground">
                    6. Privacy Inquiries
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Have questions or data requests? Reach out to{" "}
                    <a href="mailto:admin.studyroom@gmail.com" className="text-primary font-mono hover:underline">
                      admin.studyroom@gmail.com
                    </a>
                    .
                  </p>
                </div>
                <Button asChild className="rounded-full bg-gradient-to-r from-primary to-violet-600 text-white shrink-0">
                  <Link to="/contact">Contact Us</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
