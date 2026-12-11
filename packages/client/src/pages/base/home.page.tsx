import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Calendar,
  Sparkles,
  Clock,
  ShieldCheck,
  MessageSquare,
  Play,
  Pause,
  RotateCcw,
  Lock,
  Globe,
  Users,
  Zap,
  Hash,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import SEO from "@/components/seo.component";
import { useAuth } from "@/hooks/useAuth";

const previewRooms = [
  {
    name: "DSA & System Design",
    badge: "Public Hall",
    isPrivate: false,
    online: 14,
    topics: ["algorithms", "graphs", "system-design"],
    messages: [
      { user: "Aarav", handle: "aarav_dev", text: "Just pushed the Dijkstra dry-run notes to our session!", time: "2m ago" },
      { user: "Meera", handle: "meera_cs", text: "Awesome — starting the 25m focus sprint now 🚀", time: "Just now" },
    ],
  },
  {
    name: "Late Night Deep Focus",
    badge: "Silent Zone",
    isPrivate: true,
    online: 8,
    topics: ["pomodoro", "research", "writing"],
    messages: [
      { user: "Kabir", handle: "kabir_k", text: "Heads down for block #2. Drop blockers after the bell.", time: "5m ago" },
      { user: "Sana", handle: "sana_m", text: "Finished 3 chapters cleanly. Zero distractions!", time: "1m ago" },
    ],
  },
  {
    name: "Full-Stack Sprint Lab",
    badge: "Public Hall",
    isPrivate: false,
    online: 19,
    topics: ["typescript", "react", "node"],
    messages: [
      { user: "Rohan", handle: "rohan_ui", text: "Anyone pairing on WebSocket auth guards today?", time: "4m ago" },
      { user: "Diya", handle: "diya_ts", text: "Joining right after my timer wraps!", time: "Just now" },
    ],
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { authToken } = useAuth();

  const [activePreview, setActivePreview] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 25 * 60));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const secs = String(timerSeconds % 60).padStart(2, "0");
  const activeRoom = previewRooms[activePreview];

  return (
    <div className="flex flex-col min-h-screen overflow-hidden">
      <SEO
        title="StudyRoom - Find Your Perfect Study Space"
        description="Discover quiet, comfortable study rooms where you can host discussions, focus intensely, and boost your productivity without distractions."
        keywords="study rooms, study spaces, book study room, collaborative learning, productivity"
      />

      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 pt-12 pb-20 md:pt-20 md:pb-28 bg-studio-mesh overflow-hidden">
        <div className="absolute inset-0 bg-dot-matrix opacity-45 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,#000_60%,transparent_100%)] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/25 bg-primary/8 text-primary text-xs font-semibold tracking-wide shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <span>Live Collaborative Focus Studio</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-foreground">
              Where Serious Focus Meets{" "}
              <span className="text-gradient-studio">Live Collaboration</span>
            </h1>

            <p className="max-w-xl mx-auto lg:mx-0 text-base md:text-lg text-muted-foreground leading-relaxed">
              Spin up distraction-free study halls, invite classmates with private links, run focus sprints, and discuss ideas in real time—without noisy feeds.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
              <Button
                id="hero-get-started-btn"
                size="lg"
                className="w-full sm:w-auto h-12 px-7 rounded-full bg-gradient-to-r from-primary via-violet-600 to-indigo-600 text-white font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
                onClick={() => navigate("/rooms")}
              >
                Explore Study Rooms <ArrowRight size={17} className="ml-2" />
              </Button>

              <Button
                id="hero-learn-more-btn"
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-12 px-7 rounded-full border-border/70 bg-background/70 backdrop-blur-md hover:border-primary/40 hover:bg-muted/50 transition-all duration-300 cursor-pointer font-semibold"
                onClick={() => navigate(authToken ? "/rooms/add" : "/about")}
              >
                {authToken ? "Create a Room" : "Learn More"}
              </Button>
            </div>

            {/* Compact Metrics Strip */}
            <div className="pt-4 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 border-t border-border/50">
              {[
                { value: "500+", label: "Active Rooms" },
                { value: "15k+", label: "Focus Hours" },
                { value: "98%", label: "Flow Score" },
              ].map((stat, i) => (
                <div key={i} className="pt-2">
                  <div className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                    {stat.value}
                  </div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Interactive Live Room Studio Preview */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              {/* Ambient glow behind preview */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-primary/25 via-fuchsia-500/15 to-cyan-500/25 rounded-3xl blur-2xl opacity-70 animate-pulse-glow pointer-events-none" />

              <div className="relative glass-surface rounded-3xl overflow-hidden">
                {/* Window Top Bar */}
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-border/50 bg-muted/40">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                    <span className="ml-2 text-xs font-mono text-muted-foreground">
                      live-session.preview
                    </span>
                  </div>

                  {/* Interactive Room Switcher Pills */}
                  <div className="flex items-center gap-1">
                    {previewRooms.map((r, idx) => (
                      <button
                        key={r.name}
                        type="button"
                        onClick={() => setActivePreview(idx)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                          activePreview === idx
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                        }`}
                      >
                        #{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preview Body */}
                <div className="p-5 sm:p-6 space-y-5">
                  {/* Room Header + Interactive Focus Timer */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-muted/40 border border-border/50">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/12 text-primary border border-primary/20">
                          {activeRoom.isPrivate ? <Lock size={10} /> : <Globe size={10} />}
                          {activeRoom.badge}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          {activeRoom.online} studying
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-foreground truncate">
                        {activeRoom.name}
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {activeRoom.topics.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-0.5 text-[10px] font-mono px-2 py-0.5 rounded-md bg-background border border-border/60 text-muted-foreground"
                          >
                            <Hash size={9} />
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Mini Interactive Pomodoro */}
                    <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-background border border-border/60 shadow-xs shrink-0 self-start sm:self-center">
                      <div className="text-left">
                        <div className="text-[10px] font-mono uppercase text-muted-foreground">
                          Focus Timer
                        </div>
                        <div className="font-mono text-xl font-bold tracking-tight text-foreground">
                          {mins}:{secs}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setTimerRunning((v) => !v)}
                          aria-label={timerRunning ? "Pause preview timer" : "Start preview timer"}
                          className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition cursor-pointer"
                        >
                          {timerRunning ? <Pause size={14} /> : <Play size={14} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTimerRunning(false);
                            setTimerSeconds(25 * 60);
                          }}
                          aria-label="Reset preview timer"
                          className="h-8 w-8 rounded-xl bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition cursor-pointer"
                        >
                          <RotateCcw size={13} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Mock Live Chat Messages */}
                  <div className="space-y-3">
                    {activeRoom.messages.map((msg, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3 rounded-2xl bg-background/70 border border-border/40"
                      >
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary/80 to-cyan-500/80 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {msg.user.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-foreground">{msg.user}</span>
                              <span className="text-[10px] font-mono text-muted-foreground">
                                @{msg.handle}
                              </span>
                            </div>
                            <span className="text-[10px] text-muted-foreground">{msg.time}</span>
                          </div>
                          <p className="text-xs sm:text-sm text-foreground/90 mt-1 leading-relaxed">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Footer CTA inside preview */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex -space-x-2">
                      {["A", "M", "K", "S"].map((ch, idx) => (
                        <div
                          key={idx}
                          className="h-7 w-7 rounded-full border-2 border-card bg-secondary text-secondary-foreground text-[10px] font-bold flex items-center justify-center"
                        >
                          {ch}
                        </div>
                      ))}
                      <div className="h-7 px-2 rounded-full border-2 border-card bg-muted text-muted-foreground text-[10px] font-semibold flex items-center justify-center">
                        +{activeRoom.online - 4}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate("/rooms")}
                      className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      Join a real room <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section className="px-4 sm:px-6 py-20 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">
              Studio Architecture
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-foreground">
              Everything Designed for Deep Flow
            </h2>
          </div>
          <p className="text-sm md:text-base text-muted-foreground max-w-md">
            Purpose-built tools that replace scattered group chats and crowded study halls with one calm, fast workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Card 1: Real-time discussions */}
          <div className="md:col-span-7 group relative rounded-3xl border border-border/60 bg-card p-7 overflow-hidden hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
            <div className="absolute top-0 right-0 w-56 h-56 bg-primary/8 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 group-hover:bg-primary/15 transition-colors" />
            <div className="relative space-y-4">
              <div className="inline-flex p-3 rounded-2xl bg-primary/10 text-primary">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-foreground">
                Real-Time Discussion Boards
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-lg">
                Instant Socket.io chat with grouped messages, inline edits, and live active member indicators so study sessions feel cohesive and alive.
              </p>
              <div className="pt-3 flex flex-wrap gap-2">
                {["Live Typing Sync", "Message Grouping", "Instant Edits", "Zero Clutter"].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium px-3 py-1 rounded-full bg-muted/80 text-foreground/80 border border-border/50"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Access & Moderation */}
          <div className="md:col-span-5 group relative rounded-3xl border border-border/60 bg-card p-7 overflow-hidden hover:border-cyan-500/40 hover:shadow-xl hover:shadow-cyan-500/5 transition-all duration-300">
            <div className="absolute bottom-0 right-0 w-44 h-44 bg-cyan-500/10 rounded-full blur-3xl translate-y-1/3 translate-x-1/3" />
            <div className="relative space-y-4">
              <div className="inline-flex p-3 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-foreground">
                Host Controls & Private Invites
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Keep rooms open to the community or lock them down to invited classmates with email invites and instant moderation tools.
              </p>
              <div className="pt-2 flex items-center gap-3 text-xs font-mono text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted">
                  <Lock size={12} className="text-primary" /> Private
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted">
                  <Globe size={12} className="text-cyan-500" /> Public
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Built-in Focus Cadence */}
          <div className="md:col-span-5 group relative rounded-3xl border border-border/60 bg-card p-7 overflow-hidden hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-500/5 transition-all duration-300">
            <div className="relative space-y-4">
              <div className="inline-flex p-3 rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-foreground">
                Built-In Focus Sprint Timer
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every study room includes a distraction-free Pomodoro timer right inside the sidebar so you stay locked in without switching tabs.
              </p>
            </div>
          </div>

          {/* Card 4: Topic Discovery */}
          <div className="md:col-span-7 group relative rounded-3xl border border-border/60 bg-card p-7 overflow-hidden hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
            <div className="relative space-y-4">
              <div className="inline-flex p-3 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-foreground">
                Topic-Tagged Spaces & Student Profiles
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-lg">
                Filter active study halls by subject tags, follow peers you study well with, and build your personal learning hub.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {["#algorithms", "#react", "#gate-prep", "#machine-learning", "#calculus", "#system-design"].map((topic) => (
                  <span
                    key={topic}
                    className="text-xs font-mono px-2.5 py-1 rounded-lg bg-secondary/70 text-secondary-foreground"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works - Connected Steps */}
      <section className="px-4 sm:px-6 py-20 bg-muted/30 border-y border-border/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">
              Simple Workflow
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-foreground">
              From Zero to Study Flow in Seconds
            </h2>
          </div>

          <div className="relative grid md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Pick Your Space",
                desc: "Browse public study rooms by topic or spin up your own public or private study hall.",
                icon: <Sparkles className="w-5 h-5" />,
              },
              {
                step: "02",
                title: "Invite Your Crew",
                desc: "Send direct room invitations to classmates or let open learners drop in seamlessly.",
                icon: <Users className="w-5 h-5" />,
              },
              {
                step: "03",
                title: "Lock In & Discuss",
                desc: "Start a focus sprint timer, track who's active in the roster, and share notes live.",
                icon: <Calendar className="w-5 h-5" />,
              },
            ].map((item, i) => (
              <div
                key={i}
                className="relative group bg-card border border-border/60 p-7 rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    {item.icon}
                  </div>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Landing CTA Banner */}
      <section className="px-4 sm:px-6 py-20 max-w-6xl mx-auto w-full">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary via-violet-600 to-indigo-700 text-white p-8 sm:p-14 text-center shadow-2xl shadow-primary/25">
          <div className="absolute inset-0 bg-dot-matrix opacity-20 pointer-events-none" />
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-400/25 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-fuchsia-400/25 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Ready to Upgrade Your Study Routine?
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Join learners already hosting daily prep sessions, coding sprints, and silent reading blocks on StudyRoom.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                id="home-cta-rooms-btn"
                size="lg"
                className="w-full sm:w-auto h-12 px-8 rounded-full bg-white text-indigo-700 hover:bg-slate-100 font-bold shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
                onClick={() => navigate("/rooms")}
              >
                Find a Room <ArrowRight size={16} className="ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
