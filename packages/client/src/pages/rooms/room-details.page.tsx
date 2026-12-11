import { type Room } from "@/interfaces/room"
import { type ServerResponse } from "@/interfaces/server-response"
import axiosInstance from "@/lib/api"
import { useEffect, useState, useCallback } from "react"
import { useParams, Navigate, useNavigate } from "react-router-dom"
import { io } from "socket.io-client"
import SEO from "@/components/seo.component"
import NotFoundPage from "../error/NotFound"

import { useAuth } from "@/hooks/useAuth"
import Discussions, { type DiscussionChannel } from "@/components/rooms/discussions.component"
import { AxiosError } from "axios"
import { toast } from "sonner"
import InviteModal from "@/components/rooms/invite-modal.component"
import DeleteRoomButton from "@/components/rooms/delete-room-button"
import RoomUsersComponent from "@/components/rooms/room-users"
import { CompactFocusDock } from "@/components/rooms/study-studio-widgets"
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
    ChevronDown,
    Settings,
    UserPlus2,
    Trash2,
    LogOut,
    Home,
    Lock,
    Globe,
    GraduationCap,
    Bookmark,
    Share2,
    Hash,
    Link2,
} from "lucide-react"

type LoadingState =
    | "idle"
    | "fetchingRoom"
    | "checkingMember"
    | "leavingRoom"

export default function RoomDetails() {
    const { roomId } = useParams()
    const { authToken, usrInfo } = useAuth()
    const navigate = useNavigate();

    const [roomDetails, setRoomDetails] = useState<Room | null>(null)
    const [loading, setLoading] = useState<LoadingState>("fetchingRoom")
    const [errorStatus, setErrorStatus] = useState<number | null>(null)
    const [isMember, setIsMember] = useState(false)

    // Active status members list
    const [membersList, setMembersList] = useState<any[]>([])

    // Mobile sidebar, channel filter & desktop Zen mode states
    const [showLeftSidebar, setShowLeftSidebar] = useState(false)
    const [showRightSidebar, setShowRightSidebar] = useState(false)
    const [zenMode, setZenMode] = useState(false)
    const [activeChannel, setActiveChannel] = useState<DiscussionChannel>("all")

    const checkMember = useCallback(async () => {
        if (!authToken) return

        setLoading("checkingMember")
        try {
            const res = await axiosInstance.get<
                ServerResponse<{ isMember: boolean }>
            >(`/rooms/${roomId}/members/me`, {
                headers: { Authorization: `Bearer ${authToken}` },
            })

            setIsMember(res.data.data.isMember)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading("idle")
        }
    }, [roomId, authToken])

    const fetchRoomMembers = useCallback(async () => {
        if (!authToken) return;
        try {
            const res = await axiosInstance.get<ServerResponse<any[]>>(
                `/rooms/${roomId}/members`,
                { headers: { Authorization: `Bearer ${authToken}` } }
            );
            setMembersList(res.data.data);
            return res.data.data;
        } catch (err) {
            console.error("Failed to fetch room members", err);
        }
    }, [roomId, authToken]);

    const fetchRoomDetails = useCallback(async () => {
        setLoading("fetchingRoom")
        setErrorStatus(null)
        try {
            const headers = authToken ? { "Authorization": `Bearer ${authToken}` } : {}

            const res = await axiosInstance.get<ServerResponse<Room>>(
                `/rooms/${roomId}`,
                { headers }
            )
            setRoomDetails(res.data.data);

            await checkMember();
            await fetchRoomMembers();
        } catch (err) {
            console.error(err)
            if (err instanceof AxiosError) {
                setErrorStatus(err.response?.status ?? 500)
            } else {
                setErrorStatus(500)
            }
        } finally {
            setLoading("idle")
        }
    }, [roomId, authToken, checkMember, fetchRoomMembers])

    useEffect(() => {
        if (roomId) {
            fetchRoomDetails()
        }
    }, [fetchRoomDetails, roomId, authToken])

    useEffect(() => {
        if (!roomId) return;
        if (!isMember && roomDetails?.access_type === "private") return;

        const socketUrl = import.meta.env.VITE_API_BASE_URL.replace("/api/v1", "");
        const socket = io(socketUrl, {
            auth: {
                token: authToken
            },
            transports: ["websocket"]
        });

        socket.on("connect", () => {
            socket.emit("join_room", roomId, async (res: any) => {
                if (res && res.success) {
                    const currentMembers = await fetchRoomMembers();
                    if (currentMembers) {
                        socket.emit("room:update_active_status", {
                            roomId,
                            members: currentMembers
                        });
                    }
                }
            });
        });

        socket.on("room:active_status_broadcast", ({ members }: { members: any[] }) => {
            setMembersList(members);
        });

        socket.on("room:member_active_status_change", ({ userId, active }: { userId: string, active: boolean }) => {
            setMembersList((prev) =>
                prev.map((m) =>
                    m._id === userId ? { ...m, active } : m
                )
            );
        });

        socket.on("room:user_joined", (user: any) => {
            if (user._id === usrInfo?.id) {
                setIsMember(true);
            }
            setRoomDetails((prev) => {
                if (!prev) return null;
                if (prev.room_users.some((u) => u._id === user._id)) return prev;
                return {
                    ...prev,
                    room_users: [...prev.room_users, user]
                };
            });
            setMembersList((prev) => {
                if (prev.some((u) => u._id === user._id)) return prev;
                return [...prev, { ...user, active: true }];
            });
        });

        socket.on("room:user_left", (userId: string) => {
            if (userId === usrInfo?.id) {
                setIsMember(false);
            }
            setRoomDetails((prev) => {
                if (!prev) return null;
                return {
                    ...prev,
                    room_users: prev.room_users.filter((u) => u._id !== userId)
                };
            });
            setMembersList((prev) => prev.filter((u) => u._id !== userId));
        });

        socket.on("room:user_blocked", (user: any) => {
            if (user._id === usrInfo?.id) {
                setIsMember(false);
            }
            setRoomDetails((prev) => {
                if (!prev) return null;
                const isAlreadyBlocked = prev.blocked_users?.some((u) => u._id === user._id);
                return {
                    ...prev,
                    room_users: prev.room_users.filter((u) => u._id !== user._id),
                    blocked_users: isAlreadyBlocked
                        ? prev.blocked_users
                        : [...(prev.blocked_users || []), user]
                };
            });
            setMembersList((prev) => prev.filter((u) => u._id !== user._id));
        });

        socket.on("room:user_unblocked", (user: any) => {
            if (user._id === usrInfo?.id) {
                setIsMember(true);
            }
            setRoomDetails((prev) => {
                if (!prev) return null;
                const isAlreadyMember = prev.room_users.some((u) => u._id === user._id);
                return {
                    ...prev,
                    blocked_users: prev.blocked_users?.filter((u) => u._id !== user._id) || [],
                    room_users: isAlreadyMember
                        ? prev.room_users
                        : [...prev.room_users, user]
                };
            });
            setMembersList((prev) => {
                if (prev.some((u) => u._id === user._id)) return prev;
                return [...prev, { ...user, active: false }];
            });
        });

        return () => {
            socket.emit("leave_room", roomId);
            socket.disconnect();
        };
    }, [roomId, authToken, isMember, roomDetails?.access_type, fetchRoomMembers, usrInfo?.id]);

    const handleLeaveRoom = async () => {
        if (!authToken) return

        setLoading("leavingRoom")

        try {
            const res = await axiosInstance.delete<ServerResponse<null>>(
                `/rooms/${roomId}/members/me`,
                {
                    headers: { Authorization: `Bearer ${authToken}` },
                }
            )

            const { success, message } = res.data
            if (success) {
                toast.success(message)
            } else {
                toast.error(message)
            }

            setIsMember(false)
        } catch (error) {
            setIsMember(true)

            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message)
            } else {
                toast.error("Failed to leave room")
            }
        } finally {
            setLoading("idle")
        }
    }

    const handleShareRoom = () => {
        navigator.clipboard.writeText(window.location.href)
        toast.success("Room link copied to clipboard!")
    }

    if (loading === "fetchingRoom" || loading === "checkingMember") {
        return (
            <div className="min-h-[calc(100vh-4rem)] bg-studio-mesh py-3 px-3 sm:px-5">
                <div className="max-w-[1440px] mx-auto h-[calc(100vh-5.5rem)] min-h-[660px] rounded-2xl border border-border/60 bg-card/85 backdrop-blur-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
                    <div className="hidden md:block md:col-span-3 border-r border-border/50 p-4 space-y-4">
                        <Skeleton className="h-10 w-full rounded-xl" />
                        <Skeleton className="h-28 w-full rounded-xl" />
                        <Skeleton className="h-9 w-3/4 rounded-xl" />
                        <Skeleton className="h-9 w-2/3 rounded-xl" />
                    </div>
                    <div className="md:col-span-6 p-5 flex flex-col justify-between">
                        <Skeleton className="h-10 w-72 rounded-xl" />
                        <div className="space-y-4">
                            <Skeleton className="h-16 w-4/5 rounded-2xl" />
                            <Skeleton className="h-14 w-3/5 rounded-2xl" />
                            <Skeleton className="h-16 w-5/6 rounded-2xl" />
                        </div>
                        <Skeleton className="h-14 w-full rounded-2xl" />
                    </div>
                    <div className="hidden md:block md:col-span-3 border-l border-border/50 p-4 space-y-3">
                        <Skeleton className="h-9 w-full rounded-xl" />
                        <Skeleton className="h-11 w-full rounded-xl" />
                        <Skeleton className="h-11 w-full rounded-xl" />
                    </div>
                </div>
            </div>
        )
    }

    if (errorStatus === 403) {
        return (
            <NotFoundPage
                embedded
                statusCode={403}
                title="Access restricted"
                message="You don't have permission to view this private study room."
            />
        )
    }

    if (errorStatus && errorStatus >= 500) {
        return (
            <NotFoundPage
                embedded
                statusCode={errorStatus}
                title="Unable to enter room"
                message="Something went wrong while loading this study room. Please try again."
                onRetry={fetchRoomDetails}
            />
        )
    }

    if (!roomDetails) {
        return (
            <NotFoundPage
                embedded
                statusCode={errorStatus || 404}
                title="Study room not found"
                message="This room may have been deleted or the link is invalid."
            />
        )
    }

    if (!isMember && roomDetails.access_type === "private") {
        return <Navigate to="/rooms" replace />
    }

    const isOwner = Boolean(authToken && usrInfo?.id === roomDetails.room_creator._id)

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-studio-mesh transition-colors duration-300 py-2.5 sm:py-3.5 px-2.5 sm:px-5">
            <SEO
                title={roomDetails ? roomDetails.room_name : "Room Details"}
                description={roomDetails ? (roomDetails.room_tagline || `Join the study group ${roomDetails.room_name} on StudyRoom to collaborate and focus.`) : "View study room details on StudyRoom."}
                keywords={roomDetails ? `study room, ${roomDetails.room_name}, ${roomDetails.room_topics.join(", ")}` : "study room, study group"}
            />

            <div className="relative flex h-[calc(100vh-5.5rem)] min-h-[660px] max-w-[1440px] w-full mx-auto rounded-2xl border border-border/60 overflow-hidden bg-card shadow-2xl shadow-primary/5 transition-all duration-300">

                {/* Left Sidebar Mobile Backdrop */}
                {showLeftSidebar && (
                    <div
                        className="fixed inset-0 z-30 bg-black/40 md:hidden backdrop-blur-xs"
                        onClick={() => setShowLeftSidebar(false)}
                    />
                )}

                {/* Left Sidebar: Room Channels & Info */}
                <div
                    className={`fixed md:static inset-y-0 left-0 z-40 w-72 flex flex-col h-full bg-muted/35 dark:bg-slate-900/65 border-r border-border/45 backdrop-blur-md transform transition-transform duration-300 shrink-0 ${
                        showLeftSidebar ? "translate-x-0" : "-translate-x-full md:translate-x-0"
                    } ${zenMode ? "md:hidden" : ""}`}
                >
                    {/* Room Name Dropdown Header */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="w-full h-14 border-b border-border/45 flex items-center justify-between px-4 font-display font-bold text-[15px] text-foreground cursor-pointer hover:bg-muted/60 transition duration-200 select-none text-left min-w-0">
                                <span className="truncate pr-2 flex items-center gap-2">
                                    <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                                    <span className="truncate">{roomDetails.room_name}</span>
                                </span>
                                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-60 bg-popover/95 backdrop-blur-xl border border-border/60 shadow-lg rounded-xl text-popover-foreground p-1">
                            <DropdownMenuItem onClick={handleShareRoom} className="w-full flex items-center gap-2 px-2.5 py-2 text-xs text-foreground cursor-pointer hover:bg-muted rounded-lg select-none">
                                <Share2 className="h-3.5 w-3.5 text-primary" />
                                <span>Copy Room Link</span>
                            </DropdownMenuItem>

                            {isOwner && authToken ? (
                                <>
                                    <DropdownMenuItem onClick={() => navigate(`/rooms/edit/${roomDetails._id}`)} className="w-full flex items-center gap-2 px-2.5 py-2 text-xs text-foreground cursor-pointer hover:bg-muted rounded-lg select-none">
                                        <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                                        <span>Edit Room Settings</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="p-0">
                                        <InviteModal
                                            roomId={roomDetails._id}
                                            authToken={authToken}
                                            ownerEmail={roomDetails.room_creator.email}
                                            trigger={
                                                <div className="w-full flex items-center gap-2 px-2.5 py-2 text-xs text-foreground cursor-pointer hover:bg-muted rounded-lg select-none">
                                                    <UserPlus2 className="h-3.5 w-3.5 text-muted-foreground" />
                                                    <span>Invite Students</span>
                                                </div>
                                            }
                                        />
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="p-0">
                                        <DeleteRoomButton
                                            authToken={authToken}
                                            roomId={roomDetails._id}
                                            trigger={
                                                <div className="w-full flex items-center gap-2 px-2.5 py-2 text-xs text-rose-600 hover:text-rose-600 cursor-pointer hover:bg-rose-500/10 rounded-lg select-none font-semibold">
                                                    <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                                                    <span>Delete Room</span>
                                                </div>
                                            }
                                        />
                                    </DropdownMenuItem>
                                </>
                            ) : authToken && isMember ? (
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="p-0">
                                    <button
                                        id="leave-room-btn"
                                        onClick={handleLeaveRoom}
                                        disabled={loading === "leavingRoom"}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 text-xs text-rose-600 hover:text-rose-600 cursor-pointer hover:bg-rose-500/10 rounded-lg select-none font-semibold text-left"
                                    >
                                        <LogOut className="h-3.5 w-3.5 text-rose-600" />
                                        <span>{loading === "leavingRoom" ? "Leaving..." : "Leave Study Room"}</span>
                                    </button>
                                </DropdownMenuItem>
                            ) : null}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Room Cover Banner & Access Pill */}
                    <div className="relative h-28 w-full overflow-hidden shrink-0 bg-muted select-none">
                        <img
                            src={roomDetails.room_image || "/images/room-default.jpg"}
                            className="h-full w-full object-cover"
                            alt={roomDetails.room_name}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                            <span className="text-[10px] bg-black/55 text-white font-semibold px-2.5 py-0.5 rounded-full backdrop-blur-xs flex items-center gap-1 border border-white/15">
                                {roomDetails.access_type === "private" ? (
                                    <>
                                        <Lock className="h-2.5 w-2.5 text-amber-300" />
                                        Private Group
                                    </>
                                ) : (
                                    <>
                                        <Globe className="h-2.5 w-2.5 text-emerald-300" />
                                        Public Hall
                                    </>
                                )}
                            </span>
                            <button
                                type="button"
                                onClick={handleShareRoom}
                                className="h-6 w-6 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-xs border border-white/15 cursor-pointer transition"
                                title="Copy room link"
                            >
                                <Share2 className="h-3 w-3" />
                            </button>
                        </div>
                        <div className="absolute bottom-2.5 left-3 right-3 text-[11px] text-white/90 font-medium truncate">
                            Host: {roomDetails.room_creator.name} (@{roomDetails.room_creator.handle})
                        </div>
                    </div>

                    {/* Tagline */}
                    <div className="px-4 py-2.5 text-xs text-muted-foreground border-b border-border/45 select-none leading-relaxed break-words shrink-0 bg-background/30 italic">
                        {roomDetails.room_tagline || "Welcome to our focused study hub."}
                    </div>

                    {/* Channels & Study Topics */}
                    <div className="flex-1 overflow-y-auto px-2.5 py-3.5 select-none space-y-4">
                        <div>
                            <h3 className="px-2.5 pb-1.5 text-[10px] font-mono font-bold tracking-wider text-muted-foreground/80 uppercase">
                                Discussion Channels
                            </h3>
                            <div className="space-y-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveChannel("all")
                                        setShowLeftSidebar(false)
                                    }}
                                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                                        activeChannel === "all"
                                            ? "bg-primary/12 text-primary border border-primary/20"
                                            : "text-muted-foreground hover:bg-background/60 hover:text-foreground border border-transparent"
                                    }`}
                                >
                                    <Hash className="h-4 w-4 shrink-0" />
                                    <span className="truncate">study-hall-chat</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveChannel("resources")
                                        setShowLeftSidebar(false)
                                    }}
                                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                                        activeChannel === "resources"
                                            ? "bg-primary/12 text-primary border border-primary/20"
                                            : "text-muted-foreground hover:bg-background/60 hover:text-foreground border border-transparent"
                                    }`}
                                >
                                    <Link2 className="h-4 w-4 shrink-0" />
                                    <span className="truncate">shared-links-code</span>
                                </button>
                            </div>
                        </div>

                        {roomDetails.room_topics.length > 0 && (
                            <div>
                                <h3 className="px-2.5 pb-1.5 text-[10px] font-mono font-bold tracking-wider text-muted-foreground/80 uppercase">
                                    Room Topics
                                </h3>
                                <div className="space-y-0.5">
                                    {roomDetails.room_topics.map((topic, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-muted-foreground hover:bg-background/60 hover:text-foreground transition duration-150"
                                        >
                                            <Bookmark className="h-3.5 w-3.5 text-primary/60 shrink-0" />
                                            <span className="truncate font-mono">{topic.toLowerCase()}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Compact Focus Timer & Ambient Sound Dock */}
                    <CompactFocusDock />

                    {/* Bottom Status Block: User Card */}
                    {usrInfo && (
                        <div className="h-14 bg-background/60 border-t border-border/45 px-3 flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <Avatar className="h-8 w-8 shrink-0 ring-2 ring-primary/20">
                                    <AvatarImage src={usrInfo.avatar || "/user.png"} />
                                    <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-bold">
                                        {usrInfo.username?.slice(0, 2).toUpperCase() || "ST"}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col min-w-0">
                                    <span className="text-xs font-semibold text-foreground truncate leading-tight">
                                        {usrInfo.username}
                                    </span>
                                    <span className="text-[10px] font-mono text-muted-foreground truncate leading-none mt-0.5">
                                        @{usrInfo.handle}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate("/rooms")}
                                className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center cursor-pointer transition shrink-0"
                                title="Exit to Study Rooms"
                            >
                                <Home className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                </div>

                {/* Middle Panel: Active Study Discussions Board */}
                <div className="flex-1 flex flex-col h-full min-w-0 bg-background/40">
                    <Discussions
                        roomDetails={roomDetails}
                        isMember={isMember}
                        setIsMember={setIsMember}
                        onToggleLeftSidebar={() => setShowLeftSidebar(!showLeftSidebar)}
                        onToggleRightSidebar={() => setShowRightSidebar(!showRightSidebar)}
                        membersList={membersList}
                        zenMode={zenMode}
                        onToggleZenMode={() => setZenMode((z) => !z)}
                        activeChannel={activeChannel}
                    />
                </div>

                {/* Right Sidebar Mobile Backdrop */}
                {showRightSidebar && (
                    <div
                        className="fixed inset-0 z-30 bg-black/40 md:hidden backdrop-blur-xs"
                        onClick={() => setShowRightSidebar(false)}
                    />
                )}

                {/* Right Sidebar: Members List */}
                <div
                    className={`fixed md:static inset-y-0 right-0 z-40 w-64 flex flex-col h-full bg-muted/35 dark:bg-slate-900/65 border-l border-border/45 backdrop-blur-md transform transition-transform duration-300 shrink-0 ${
                        showRightSidebar ? "translate-x-0" : "translate-x-full md:translate-x-0"
                    } ${zenMode ? "md:hidden" : ""}`}
                >
                    <RoomUsersComponent
                        roomId={roomDetails._id}
                        room_users={membersList}
                        blocked_users={roomDetails.blocked_users}
                        setRoomDetails={setRoomDetails}
                        authToken={authToken}
                        isOwner={isOwner}
                        creatorId={roomDetails.room_creator._id}
                    />
                </div>

            </div>
        </div>
    )
}
