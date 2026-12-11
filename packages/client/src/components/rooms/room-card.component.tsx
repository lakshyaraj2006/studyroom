import type { Room } from "@/interfaces/room";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "../ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { buttonVariants } from "../ui/button";
import { Link } from "react-router-dom";
import { ArrowUpRight, Globe, Hash, Lock, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RoomCard({
    _id,
    room_name,
    room_tagline,
    room_creator,
    room_users,
    room_topics,
    room_image,
    access_type,
}: Room) {
    const isPrivate = access_type === "private";

    return (
        <Card className="group relative overflow-hidden flex flex-col justify-between border border-border/60 hover:border-primary/45 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1.5 transition-all duration-300 bg-card rounded-3xl pt-0 pb-0 gap-0">
            <div>
                <div className="relative overflow-hidden aspect-[16/10] bg-muted">
                    <img
                        src={room_image || "/images/room-default.jpg"}
                        alt={room_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/10" />

                    {/* Top Floating Access Pill */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span
                            className={cn(
                                "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md border",
                                isPrivate
                                    ? "bg-amber-500/20 text-amber-100 border-amber-400/30"
                                    : "bg-emerald-500/20 text-emerald-50 border-emerald-400/30"
                            )}
                        >
                            {isPrivate ? <Lock size={11} /> : <Globe size={11} />}
                            {isPrivate ? "Private" : "Public"}
                        </span>
                    </div>

                    {/* Bottom Floating Member Count & Avatar Stack */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                        <div className="flex items-center -space-x-2">
                            {room_users.slice(0, 3).map((u) => (
                                <Avatar key={u._id} className="h-6 w-6 ring-2 ring-black/40">
                                    <AvatarImage src={u.avatar || "/user.png"} />
                                    <AvatarFallback className="bg-primary text-white text-[9px] font-bold">
                                        {u.name?.slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                            ))}
                        </div>

                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md text-white text-[11px] font-medium border border-white/15">
                            <Users size={11} />
                            {room_users.length} {room_users.length === 1 ? "member" : "members"}
                        </span>
                    </div>
                </div>

                <CardHeader className="p-5 pb-3">
                    <CardTitle className="font-display text-xl font-bold tracking-tight text-foreground line-clamp-1 group-hover:text-primary transition-colors duration-300">
                        {room_name}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-sm text-muted-foreground leading-relaxed mt-1.5 min-h-[2.6rem]">
                        {room_tagline}
                    </CardDescription>

                    <div className="flex flex-wrap gap-1.5 mt-4">
                        {room_topics.slice(0, 3).map((topic) => (
                            <span
                                key={topic}
                                className="inline-flex items-center gap-0.5 text-[11px] font-mono bg-secondary/80 text-secondary-foreground px-2.5 py-0.5 rounded-lg font-medium"
                            >
                                <Hash size={10} className="opacity-70" />
                                {topic}
                            </span>
                        ))}
                        {room_topics.length > 3 && (
                            <span className="text-[11px] font-mono text-muted-foreground font-semibold px-1.5 py-0.5">
                                +{room_topics.length - 3}
                            </span>
                        )}
                    </div>
                </CardHeader>
            </div>

            <CardContent className="p-5 pt-3.5 border-t border-border/50 flex items-center justify-between mt-3 bg-muted/20">
                <Link
                    to={`/profile/${room_creator.handle}`}
                    className="flex items-center gap-2.5 hover:text-primary transition-colors group/owner min-w-0"
                >
                    <Avatar className="h-8 w-8 ring-2 ring-primary/15 shrink-0">
                        <AvatarImage src={room_creator.avatar || "/user.png"} />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                            {room_creator.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>

                    <div className="flex flex-col min-w-0">
                        <span className="text-xs font-semibold text-foreground group-hover/owner:text-primary transition-colors leading-tight truncate">
                            {room_creator.name}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground leading-tight mt-0.5 truncate">
                            Host · @{room_creator.handle}
                        </span>
                    </div>
                </Link>

                <Link
                    to={`/rooms/${_id}`}
                    className={cn(
                        buttonVariants({ size: "sm" }),
                        "rounded-full px-4 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm shadow-primary/20 hover:shadow-primary/35 transition-all duration-300 active:scale-95 cursor-pointer shrink-0 font-semibold"
                    )}
                >
                    Enter
                    <ArrowUpRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
            </CardContent>
        </Card>
    );
}
