import { useState, useEffect, useRef, useMemo } from "react";
import { type Room } from "@/interfaces/room";
import { type IDiscussion } from "@/interfaces/discussion";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { type ServerResponse } from "@/interfaces/server-response";
import { AxiosError } from "axios";
import {
    Loader2Icon,
    UserPlus2Icon,
    Menu,
    Users,
    Search,
    X,
    ArrowDown,
    Maximize2,
    Minimize2,
    Hash,
    Link2,
} from "lucide-react";
import { io } from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import DiscussionItem from "./discussion-item";
import DiscussionInput, { type ReplyTarget } from "./discussion-input";

export type DiscussionChannel = "all" | "resources";

type DiscussionsProps = {
    roomDetails: Room;
    isMember: boolean;
    setIsMember: React.Dispatch<React.SetStateAction<boolean>>;
    onToggleLeftSidebar?: () => void;
    onToggleRightSidebar?: () => void;
    membersList?: any[];
    zenMode?: boolean;
    onToggleZenMode?: () => void;
    activeChannel?: DiscussionChannel;
};

const getDateLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: d.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
    });
};

export default function Discussions({
    roomDetails,
    isMember,
    setIsMember,
    onToggleLeftSidebar,
    onToggleRightSidebar,
    membersList = [],
    zenMode = false,
    onToggleZenMode,
    activeChannel = "all",
}: DiscussionsProps) {
    const { authToken, usrInfo } = useAuth();
    const axiosPrivate = useAxiosPrivate();

    const [discussions, setDiscussions] = useState<IDiscussion[]>([]);
    const [fetching, setFetching] = useState(false);
    const [joining, setJoining] = useState(false);

    const [showSearch, setShowSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [showScrollBottom, setShowScrollBottom] = useState(false);
    const [replyingTo, setReplyingTo] = useState<ReplyTarget | null>(null);

    const [isBlockedLocal, setIsBlockedLocal] = useState(() =>
        roomDetails.blocked_users?.some((user) => user._id === usrInfo?.id) || false
    );

    const scrollRef = useRef<HTMLDivElement>(null);

    const fetchDiscussions = async () => {
        setFetching(true);
        try {
            const response = await axiosPrivate.get<ServerResponse<IDiscussion[]>>(
                `/rooms/${roomDetails._id}/discussions`
            );
            if (response.data.success) {
                setDiscussions(response.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch discussions", error);
            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message || "Failed to load discussions");
            }
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        setIsBlockedLocal(
            roomDetails.blocked_users?.some((user) => user._id === usrInfo?.id) || false
        );
    }, [roomDetails, usrInfo]);

    useEffect(() => {
        if (roomDetails._id && (isMember || roomDetails.access_type === "public")) {
            fetchDiscussions();
        } else {
            setDiscussions([]);
        }
    }, [roomDetails._id, isMember]);

    useEffect(() => {
        if (!roomDetails._id) return;
        if (!isMember && roomDetails.access_type === "private") return;

        const socketUrl = import.meta.env.VITE_API_BASE_URL.replace("/api/v1", "");
        const socket = io(socketUrl, {
            auth: {
                token: authToken
            },
            transports: ["websocket"]
        });

        socket.on("connect", () => {
            socket.emit("join_room", roomDetails._id, (res: { success: boolean; message?: string }) => {
                if (!res.success) {
                    console.error("Socket room subscription error:", res.message);
                }
            });
        });

        socket.on("discussion:created", (discussion: IDiscussion) => {
            setDiscussions((prev) => {
                if (prev.some((d) => d._id === discussion._id)) return prev;
                return [...prev, discussion];
            });
        });

        socket.on("discussion:updated", (updated: IDiscussion) => {
            setDiscussions((prev) =>
                prev.map((d) => (d._id === updated._id ? updated : d))
            );
        });

        socket.on("discussion:deleted", (deletedId: string) => {
            setDiscussions((prev) => prev.filter((d) => d._id !== deletedId));
        });

        socket.on("room:blocked", ({ roomId }: { roomId: string }) => {
            if (roomId === roomDetails._id) {
                setIsBlockedLocal(true);
                setIsMember(false);
            }
        });

        return () => {
            socket.emit("leave_room", roomDetails._id);
            socket.disconnect();
        };
    }, [roomDetails._id, authToken, isMember]);

    const scrollToBottom = (smooth = false) => {
        if (!scrollRef.current) return;
        scrollRef.current.scrollTo({
            top: scrollRef.current.scrollHeight,
            behavior: smooth ? "smooth" : "auto",
        });
    };

    useEffect(() => {
        if (!searchQuery.trim()) {
            scrollToBottom(false);
        }
    }, [discussions.length, searchQuery, activeChannel]);

    const handleScroll = () => {
        const el = scrollRef.current;
        if (!el) return;
        const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
        setShowScrollBottom(distanceFromBottom > 180);
    };

    const handleSendMessage = async (content: string) => {
        try {
            await axiosPrivate.post<ServerResponse<IDiscussion>>(
                `/rooms/${roomDetails._id}/discussions`,
                { content }
            );
        } catch (error) {
            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message || "Failed to send message");
            } else {
                toast.error("Failed to send message");
            }
            throw error;
        }
    };

    const handleSaveEdit = async (discussionId: string, content: string) => {
        try {
            await axiosPrivate.patch<ServerResponse<IDiscussion>>(
                `/discussions/${discussionId}`,
                { content }
            );
            toast.success("Message updated");
        } catch (error) {
            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message || "Failed to update message");
            } else {
                toast.error("Failed to update message");
            }
            throw error;
        }
    };

    const handleDeleteMessage = async (discussionId: string) => {
        if (!window.confirm("Are you sure you want to delete this message?")) return;
        try {
            const response = await axiosPrivate.delete<ServerResponse<null>>(
                `/discussions/${discussionId}`
            );
            if (response.data.success) {
                toast.success("Message deleted");
            }
        } catch (error) {
            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message || "Failed to delete message");
            } else {
                toast.error("Failed to delete message");
            }
        }
    };

    const handleJoinRoom = async () => {
        setJoining(true);
        try {
            const response = await axiosPrivate.post<ServerResponse<null>>(
                `/rooms/${roomDetails._id}/members/me`,
                null
            );
            if (response.data.success) {
                toast.success(response.data.message || "Joined room successfully");
                setIsMember(true);
            }
        } catch (error) {
            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message || "Failed to join room");
            } else {
                toast.error("Failed to join room");
            }
        } finally {
            setJoining(false);
        }
    };

    const isRoomCreator = usrInfo?.id === roomDetails.room_creator._id;
    const onlineCount = membersList.filter((m) => m.active).length;

    const visibleDiscussions = useMemo(() => {
        let base = discussions;

        if (activeChannel === "resources") {
            base = base.filter(
                (d) => /https?:\/\/[^\s]+/.test(d.content) || /`[^`]+`/.test(d.content)
            );
        }

        const q = searchQuery.trim().toLowerCase();
        if (!q) return base;
        return base.filter(
            (d) =>
                d.content.toLowerCase().includes(q) ||
                d.user.name.toLowerCase().includes(q) ||
                d.user.handle.toLowerCase().includes(q)
        );
    }, [discussions, searchQuery, activeChannel]);

    const checkIsGrouped = (currentItem: IDiscussion, prevItem?: IDiscussion) => {
        if (!prevItem) return false;
        if (currentItem.user._id !== prevItem.user._id) return false;

        const currentDate = new Date(currentItem.createdAt).toDateString();
        const prevDate = new Date(prevItem.createdAt).toDateString();
        if (currentDate !== prevDate) return false;

        const currentMs = new Date(currentItem.createdAt).getTime();
        const prevMs = new Date(prevItem.createdAt).getTime();
        return (currentMs - prevMs) / 60000 < 5;
    };

    const channelName = activeChannel === "resources" ? "shared-links-code" : "study-hall-chat";

    return (
        <div className="relative flex flex-col h-full flex-1 overflow-hidden">
            {/* Header Bar */}
            <div className="h-14 border-b border-border/45 px-4 sm:px-5 flex items-center justify-between shrink-0 select-none bg-background/60 backdrop-blur-md gap-2">
                <div className="flex items-center min-w-0 gap-2.5">
                    <button
                        onClick={onToggleLeftSidebar}
                        className="md:hidden p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer"
                        title="Toggle navigation"
                    >
                        <Menu className="h-4 w-4" />
                    </button>

                    {activeChannel === "resources" ? (
                        <Link2 className="h-4 w-4 text-primary shrink-0" />
                    ) : (
                        <Hash className="h-4 w-4 text-primary shrink-0" />
                    )}
                    <span className="font-display text-base font-bold text-foreground truncate">
                        {channelName}
                    </span>

                    <div className="h-4 w-px bg-border/50 mx-1 hidden sm:inline shrink-0" />

                    <span className="text-xs text-muted-foreground truncate hidden lg:inline">
                        {activeChannel === "resources"
                            ? "Filtered view of messages containing study links or code snippets"
                            : roomDetails.room_tagline || "Grind together, shine together!"}
                    </span>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                        type="button"
                        onClick={() => {
                            setShowSearch((v) => !v);
                            if (showSearch) setSearchQuery("");
                        }}
                        className={`p-1.5 rounded-lg transition cursor-pointer ${
                            showSearch
                                ? "bg-primary/12 text-primary"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                        title="Search messages"
                    >
                        <Search className="h-4 w-4" />
                    </button>

                    {onToggleZenMode && (
                        <button
                            type="button"
                            onClick={onToggleZenMode}
                            className={`hidden md:flex p-1.5 rounded-lg transition cursor-pointer ${
                                zenMode
                                    ? "bg-primary/12 text-primary"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`}
                            title={zenMode ? "Show sidebars" : "Focus mode (hide sidebars)"}
                        >
                            {zenMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                        </button>
                    )}

                    <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        {onlineCount} online
                    </span>

                    <button
                        onClick={onToggleRightSidebar}
                        className="md:hidden p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer"
                        title="Toggle student roster"
                    >
                        <Users className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Expandable Search Bar */}
            {showSearch && (
                <div className="px-5 py-2.5 border-b border-border/45 bg-muted/35 flex items-center gap-2 shrink-0">
                    <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter messages by text or member..."
                        autoFocus
                        className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                    {searchQuery && (
                        <span className="text-xs font-mono text-muted-foreground shrink-0">
                            {visibleDiscussions.length} match{visibleDiscussions.length === 1 ? "" : "es"}
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={() => {
                            setSearchQuery("");
                            setShowSearch(false);
                        }}
                        className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                        title="Close search"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}

            {/* Chat Area Scroll Container */}
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto px-3 sm:px-6 py-5 space-y-1"
            >
                {fetching ? (
                    <div className="space-y-5 px-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="flex items-start gap-3.5">
                                <Skeleton className="h-9 w-9 rounded-full shrink-0" />
                                <div className="space-y-2 flex-1">
                                    <Skeleton className="h-4 w-40" />
                                    <Skeleton className="h-10 w-3/4 rounded-xl" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        {/* Classic Discussion Channel Opening Header */}
                        {!searchQuery && (
                            <div className="pb-6 mb-4 border-b border-border/45 space-y-3 pt-2 px-2">
                                <div className="h-14 w-14 rounded-2xl bg-primary/12 border border-primary/20 text-primary flex items-center justify-center">
                                    {activeChannel === "resources" ? (
                                        <Link2 className="h-7 w-7" />
                                    ) : (
                                        <Hash className="h-7 w-7" />
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <h2 className="font-display text-2xl font-bold text-foreground">
                                        {activeChannel === "resources"
                                            ? "Shared Links & Code"
                                            : `Welcome to #${roomDetails.room_name}`}
                                    </h2>
                                    <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
                                        {activeChannel === "resources"
                                            ? "Every link and `code` snippet shared in this room appears here automatically."
                                            : roomDetails.room_tagline || "This is the start of the discussion board. Ask questions, share resources, and stay accountable."}
                                    </p>
                                </div>
                            </div>
                        )}

                        {visibleDiscussions.length === 0 ? (
                            <div className="flex flex-col items-center justify-center text-center py-12 px-6">
                                <p className="text-sm font-medium text-muted-foreground">
                                    {searchQuery
                                        ? `No messages matched "${searchQuery}".`
                                        : activeChannel === "resources"
                                            ? "No links or code snippets shared yet."
                                            : isMember
                                                ? "No messages yet — kick off the discussion below!"
                                                : "Join this study room to start posting in the discussion."}
                                </p>
                            </div>
                        ) : (
                            visibleDiscussions.map((item, idx) => {
                                const prev = visibleDiscussions[idx - 1];
                                const currentDay = new Date(item.createdAt).toDateString();
                                const prevDay = prev ? new Date(prev.createdAt).toDateString() : null;
                                const showDateDivider = currentDay !== prevDay;
                                const isGrouped = checkIsGrouped(item, prev);
                                const senderActive = membersList.find(m => m._id === item.user._id)?.active || false;

                                return (
                                    <div key={item._id}>
                                        {showDateDivider && (
                                            <div className="relative flex items-center justify-center my-5 select-none">
                                                <div className="absolute inset-x-0 h-px bg-border/50" />
                                                <span className="relative px-3.5 py-0.5 rounded-full bg-card border border-border/50 text-[11px] font-mono font-semibold text-muted-foreground">
                                                    {getDateLabel(item.createdAt)}
                                                </span>
                                            </div>
                                        )}

                                        <DiscussionItem
                                            item={item}
                                            currentUserId={usrInfo?.id}
                                            isRoomCreator={isRoomCreator}
                                            creatorId={roomDetails.room_creator._id}
                                            onSave={handleSaveEdit}
                                            onDelete={handleDeleteMessage}
                                            onReply={(target) => setReplyingTo(target)}
                                            isGrouped={isGrouped}
                                            senderActive={senderActive}
                                        />
                                    </div>
                                );
                            })
                        )}
                    </>
                )}
            </div>

            {/* Jump to Latest Floating Button */}
            {showScrollBottom && (
                <button
                    type="button"
                    onClick={() => scrollToBottom(true)}
                    className="absolute bottom-24 right-6 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-lg shadow-primary/25 hover:opacity-95 transition cursor-pointer"
                >
                    <ArrowDown className="h-3.5 w-3.5" />
                    Latest
                </button>
            )}

            {/* Bottom Input Area or Join Room CTA */}
            <div className="p-3.5 sm:p-4 bg-background/60 border-t border-border/45 backdrop-blur-md shrink-0">
                {isBlockedLocal ? (
                    <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3.5 text-center flex flex-col items-center gap-1">
                        <p className="text-xs font-bold text-destructive">
                            You have been blocked from participating in this room
                        </p>
                        <p className="text-[11px] text-destructive/80 font-medium">
                            You can view the bulletin board but cannot post messages.
                        </p>
                    </div>
                ) : isMember ? (
                    <DiscussionInput
                        onSend={handleSendMessage}
                        channelName={channelName}
                        replyingTo={replyingTo}
                        onCancelReply={() => setReplyingTo(null)}
                    />
                ) : (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-muted/50 rounded-2xl border border-border/50">
                        <div className="text-center sm:text-left">
                            <p className="text-sm font-semibold text-foreground">
                                Visiting as Guest
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Join this study room to write on the board and collaborate with students.
                            </p>
                        </div>
                        <Button
                            className="w-full sm:w-auto rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer h-10 px-5 text-xs font-semibold"
                            onClick={handleJoinRoom}
                            disabled={joining}
                        >
                            {joining ? (
                                <>
                                    <Loader2Icon className="animate-spin h-3.5 w-3.5 mr-1.5" />
                                    Joining...
                                </>
                            ) : (
                                <>
                                    <UserPlus2Icon className="h-3.5 w-3.5 mr-1.5" />
                                    Join Study Room
                                </>
                            )}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
