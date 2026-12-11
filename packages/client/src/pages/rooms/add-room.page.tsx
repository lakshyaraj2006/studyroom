import RoomForm from "@/components/rooms/room-form.component"
import SEO from "@/components/seo.component"
import { CheckCircle2, Sparkles } from "lucide-react"

export default function AddRoomPage() {
    return (
        <div className="min-h-screen bg-studio-mesh text-foreground transition-colors duration-300 relative overflow-hidden">
            <SEO
                title="Create Study Room"
                description="Create a new study room on StudyRoom, select tags, set privacy controls, and invite peers to study together."
                keywords="create study room, start study group, study room tags, student collaboration"
            />
            <div className="absolute inset-0 bg-dot-matrix opacity-35 pointer-events-none" />

            <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
                <div className="grid lg:grid-cols-12 gap-10 items-start">
                    <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs rounded-full bg-primary/10 border border-primary/20 text-primary font-semibold">
                            <Sparkles size={13} />
                            <span>Launch Your Studio</span>
                        </div>

                        <h1 className="font-display text-3xl md:text-5xl font-bold leading-[1.1] tracking-tight text-foreground">
                            Create Your{" "}
                            <span className="text-gradient-studio">Study Room</span>
                        </h1>

                        <p className="text-muted-foreground text-base leading-relaxed">
                            Organize subjects, collaborate in real time, and build a calm, consistent routine with peers.
                        </p>

                        <div className="space-y-3 pt-2">
                            {[
                                "Organize discovery with clear subject tags",
                                "Choose open public halls or invite-only privacy",
                                "Includes live chat, presence roster & focus timer",
                            ].map((point) => (
                                <div key={point} className="flex items-start gap-3 text-sm text-foreground/85">
                                    <CheckCircle2 size={17} className="text-primary shrink-0 mt-0.5" />
                                    <span>{point}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-7 glass-surface rounded-3xl p-6 md:p-8">
                        <div className="mb-6 pb-4 border-b border-border/50">
                            <h2 className="font-display text-2xl font-bold text-foreground">Room Setup</h2>
                            <p className="text-sm text-muted-foreground mt-0.5">
                                Configure your room details in under a minute
                            </p>
                        </div>

                        <RoomForm />
                    </div>
                </div>
            </div>
        </div>
    )
}
