import type { Profile } from "@/interfaces/profile";
import { Mail, User, Tag, Calendar, Activity, Compass } from "lucide-react";

interface ProfileOverviewComponentProps {
    profile: Profile | null;
    userHandle: string;
    isOwnProfile: boolean;
}

export default function ProfileOverviewComponent({ profile, userHandle, isOwnProfile }: ProfileOverviewComponentProps) {
    if (!isOwnProfile) {
        return (
            <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3 p-4 rounded-2xl border border-border/50 bg-background/60">
                        <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                            <User className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Username</p>
                            <p className="text-sm font-bold text-foreground mt-0.5">{profile?.username}</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 rounded-2xl border border-border/50 bg-background/60">
                        <div className="p-2.5 bg-cyan-500/10 rounded-xl text-cyan-600 dark:text-cyan-400">
                            <Tag className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">User Handle</p>
                            <p className="text-sm font-mono font-bold text-foreground mt-0.5">@{userHandle}</p>
                        </div>
                    </div>
                </div>

                <div className="p-5 rounded-2xl border border-border/50 bg-background/60 space-y-2">
                    <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Bio</p>
                    <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                        {profile?.bio || "This user hasn't written a bio yet."}
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3 p-4 rounded-2xl border border-border/50 bg-background/60">
                        <div className="p-2.5 bg-violet-500/10 rounded-xl text-violet-600 dark:text-violet-400">
                            <Compass className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Rooms Joined</p>
                            <p className="text-sm font-bold text-foreground mt-0.5">{profile?.joined_rooms?.length || 0} rooms</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 rounded-2xl border border-border/50 bg-background/60">
                        <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
                            <Activity className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Last Active</p>
                            <p className="text-sm font-bold text-foreground mt-0.5">
                                {profile?.last_active
                                    ? new Date(profile.last_active).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                                    : "—"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            <div className="border-b border-border/50 pb-4">
                <h2 className="font-display text-xl font-bold tracking-tight text-foreground">Account Overview</h2>
                <p className="text-sm text-muted-foreground">General information about your StudyRoom profile.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-4 rounded-2xl border border-border/50 bg-background/60">
                    <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                        <User className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Username</p>
                        <p className="text-sm font-bold text-foreground mt-0.5">{profile?.username}</p>
                    </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl border border-border/50 bg-background/60">
                    <div className="p-2.5 bg-cyan-500/10 rounded-xl text-cyan-600 dark:text-cyan-400">
                        <Tag className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">User Handle</p>
                        <p className="text-sm font-mono font-bold text-foreground mt-0.5">@{userHandle}</p>
                    </div>
                </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-2xl border border-border/50 bg-background/60">
                <div className="p-2.5 bg-violet-500/10 rounded-xl text-violet-600 dark:text-violet-400">
                    <Mail className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-mono text-muted-foreground font-semibold uppercase tracking-wider">Email Address</p>
                    <p className="text-sm font-bold text-foreground mt-0.5 break-all">{profile?.email}</p>
                </div>
            </div>

            <div className="p-5 rounded-2xl border border-border/50 bg-background/60 space-y-2">
                <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Bio</p>
                <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                    {profile?.bio || "No bio written yet. Click on Edit Settings to add one!"}
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-start gap-3 p-4 rounded-2xl border border-border/50 bg-background/60">
                    <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                        <Compass className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Rooms Joined</p>
                        <p className="text-sm font-bold text-foreground mt-0.5">{profile?.joined_rooms?.length || 0} rooms</p>
                    </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl border border-border/50 bg-background/60">
                    <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-400">
                        <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Last Login</p>
                        <p className="text-sm font-bold text-foreground mt-0.5">
                            {profile?.last_login
                                ? new Date(profile.last_login).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                                : "—"}
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl border border-border/50 bg-background/60">
                    <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
                        <Activity className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Last Active</p>
                        <p className="text-sm font-bold text-foreground mt-0.5">
                            {profile?.last_active
                                ? new Date(profile.last_active).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                                : "—"}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
