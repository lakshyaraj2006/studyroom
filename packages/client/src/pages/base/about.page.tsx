import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, BookOpen, Users, Compass, HelpCircle, HeartHandshake, AlertCircle, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import SEO from "@/components/seo.component";

export default function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen overflow-hidden">
      <SEO
        title="About StudyRoom - Our Vision & Values"
        description="Learn about the mission, values, and platform guidelines behind StudyRoom, the ultimate platform for quiet study spaces and collaborative group learning."
        keywords="about studyroom, quiet study spaces, study room booking, collaborative learning, student productivity"
      />

      {/* Intro Hero */}
      <section className="relative px-4 sm:px-6 pt-16 pb-16 md:py-24 bg-studio-mesh">
        <div className="absolute inset-0 bg-dot-matrix opacity-35 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_60%,transparent_100%)] pointer-events-none" />
        <div className="relative z-10 text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/25 bg-primary/8 text-primary text-xs font-semibold tracking-wide">
            <Sparkles size={13} />
            <span>Our Story & Vision</span>
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight leading-[1.08] text-foreground">
            Reimagining the{" "}
            <span className="text-gradient-studio">Study Experience</span>
          </h1>
          <p className="max-w-2xl mx-auto text-base md:text-lg text-muted-foreground leading-relaxed">
            StudyRoom was built on a simple premise: finding a focused, supportive study environment should feel effortless. We connect learners, project teams, and mentors in calm, purpose-built rooms.
          </p>
        </div>
      </section>

      {/* The Problem vs Our Solution */}
      <section className="relative px-4 sm:px-6 py-16 max-w-6xl mx-auto w-full">
        <div className="text-center mb-12 space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">
            Why We Built This
          </span>
          <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-foreground">
            Bridging the Workspace Gap
          </h2>
          <p className="text-muted-foreground text-sm md:text-base">
            Why traditional study coordination breaks down—and how StudyRoom fixes it.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* The Problem */}
          <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-7 md:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-destructive/15 text-destructive">
                <AlertCircle size={20} />
              </div>
              <h3 className="font-display text-xl font-bold text-destructive">
                Traditional Obstacles
              </h3>
            </div>
            <ul className="space-y-4 text-sm text-foreground/80">
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-destructive shrink-0" />
                <span>Noisy coffee shops and crowded libraries with zero guaranteed seating.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-destructive shrink-0" />
                <span>Fragmented chat threads that bury study goals under off-topic chatter.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-destructive shrink-0" />
                <span>No shared focus rhythm, leading to frequent tab-switching and burnout.</span>
              </li>
            </ul>
          </div>

          {/* Our Solution */}
          <div className="rounded-3xl border border-primary/25 bg-primary/5 p-7 md:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-primary/15 text-primary">
                <HeartHandshake size={20} />
              </div>
              <h3 className="font-display text-xl font-bold text-primary">
                The StudyRoom Way
              </h3>
            </div>
            <ul className="space-y-4 text-sm text-foreground/85">
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                <span>Instant public or private study halls with clean member invitations.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                <span>Dedicated in-room live discussion boards with real-time presence tracking.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                <span>Built-in focus timer and host moderation tools to protect your flow.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="relative px-4 sm:px-6 py-20 bg-muted/30 border-y border-border/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">
              Principles
            </span>
            <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-foreground">
              Our Core Values
            </h2>
            <p className="text-muted-foreground text-sm md:text-base">
              The driving pillars behind everything we build at StudyRoom.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Focus First",
                desc: "We prioritize calm, uncluttered interfaces so you can drop into deep concentration without visual noise.",
                icon: <BookOpen className="w-5 h-5" />,
                tone: "bg-primary/10 text-primary",
              },
              {
                title: "Collaborative Growth",
                desc: "Features crafted so group prep, peer accountability, and knowledge sharing feel natural and fast.",
                icon: <Users className="w-5 h-5" />,
                tone: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
              },
              {
                title: "Inclusive Access",
                desc: "Creating or joining a study space takes seconds—with zero friction for students anywhere.",
                icon: <Compass className="w-5 h-5" />,
                tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
              },
            ].map((item, i) => (
              <Card
                key={i}
                className="bg-card border border-border/60 hover:border-primary/40 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 rounded-3xl"
              >
                <CardContent className="p-7 flex flex-col items-start text-left">
                  <div className={`p-3 rounded-2xl mb-5 ${item.tone}`}>
                    {item.icon}
                  </div>
                  <h3 className="font-display text-lg font-bold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Etiquette */}
      <section className="relative px-4 sm:px-6 py-20 max-w-5xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center justify-center gap-2.5">
            <HelpCircle className="text-primary w-6 h-6" /> Workspace Etiquette
          </h2>
          <p className="text-muted-foreground text-sm md:text-base">
            Simple guidelines that keep every StudyRoom welcoming and productive.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {[
            {
              title: "Respect Quiet Zones",
              desc: "In quiet focus rooms, keep discussion concise and relevant so everyone stays in flow."
            },
            {
              title: "Active Participation",
              desc: "In collaborative rooms, share resources, hints, and encouragement openly with peers."
            },
            {
              title: "Keep Topics Clear",
              desc: "Tag your rooms accurately so learners looking for the same subjects can find you."
            },
            {
              title: "Positive Interactions",
              desc: "Maintain a constructive, kind, and supportive atmosphere across all discussion feeds."
            }
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl border border-border/60 bg-card hover:border-primary/30 transition-colors flex gap-4 items-start"
            >
              <span className="font-mono font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-lg text-xs shrink-0">
                0{idx + 1}
              </span>
              <div>
                <h4 className="font-display font-bold text-foreground text-base">{item.title}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Card */}
      <section className="px-4 sm:px-6 pb-20 max-w-5xl mx-auto w-full">
        <Card className="bg-gradient-to-br from-primary via-violet-600 to-indigo-700 text-white shadow-2xl shadow-primary/20 p-8 md:p-12 text-center rounded-3xl relative overflow-hidden border-0">
          <div className="absolute inset-0 bg-dot-matrix opacity-20 pointer-events-none" />
          <div className="relative space-y-4 max-w-xl mx-auto">
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight">
              Ready to Discover Rooms?
            </h2>
            <p className="text-sm opacity-90 leading-relaxed">
              Browse public study sessions or create a custom private room to study with your classmates or project group.
            </p>
            <div className="pt-2">
              <Button
                id="about-browse-rooms-btn"
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto h-11 px-7 bg-white text-indigo-700 hover:bg-slate-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 font-bold cursor-pointer rounded-full"
                onClick={() => navigate("/rooms")}
              >
                Browse Study Rooms <ArrowRight size={16} className="ml-2" />
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
