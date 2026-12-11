import type { RoomInvitation } from "@/interfaces/room-invitation"
import { type ServerResponse } from "@/interfaces/server-response"
import axiosInstance from "@/lib/api"
import { useEffect, useState } from "react"
import { Button } from "../ui/button"
import { Clock, Loader2Icon } from "lucide-react"
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar"
import { toast } from "sonner"
import { AxiosError } from "axios"

type RoomInvitationsComponentProps = {
    roomId: string
    authToken: string | undefined
    refreshKey: number
}

export default function RoomInvitationsComponent({
    roomId,
    authToken,
    refreshKey,
}: RoomInvitationsComponentProps) {
    const [invitations, setInvitations] = useState<RoomInvitation[]>([])
    const [cancellingUserId, setCancellingUserId] =
        useState<string | null>(null)

    useEffect(() => {
        fetchInvitations()
    }, [roomId, refreshKey])

    const handleError = (error: any) => {
        if (error instanceof AxiosError) {
            toast.error(error.response?.data?.message)
        } else {
            toast.error(error.message || "Something went wrong")
        }
    }

    const fetchInvitations = async () => {
        try {
            const response =
                await axiosInstance.get<
                    ServerResponse<RoomInvitation[]>
                >(`/rooms/${roomId}/invitations`, {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                })

            setInvitations(response.data.data)
        } catch (error) {
            handleError(error)
        }
    }

    const handleCancelInvite = async (
        sentToUserId: string
    ) => {
        if (cancellingUserId) return

        setCancellingUserId(sentToUserId)

        try {
            const response =
                await axiosInstance.delete<
                    ServerResponse<null>
                >(`/rooms/${roomId}/invitations/users/${sentToUserId}`, {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                })

            const { success, message } = response.data

            if (success) {
                toast.success(message)
            } else {
                toast.error(message)
            }

            fetchInvitations()
        } catch (error) {
            handleError(error)
        } finally {
            setCancellingUserId(null)
        }
    }

    if (!invitations.length) return null

    return (
        <div className="space-y-2.5 pt-2 border-t border-border/50">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-amber-500" />
                    Pending Invitations
                </span>
                <span>{invitations.length}</span>
            </div>

            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {invitations.map((invitation) => {
                    const { sent_to_user: user } = invitation
                    const isCancelling = cancellingUserId === user._id

                    return (
                        <div
                            key={user._id}
                            className="flex items-center justify-between rounded-2xl border border-border/60 bg-background/70 p-3 transition-all hover:border-primary/30"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <Avatar className="h-10 w-10 shrink-0">
                                    <AvatarImage src={user.avatar || "/user.png"} />
                                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                                        {user.name.slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>

                                <div className="flex flex-col min-w-0">
                                    <span className="text-sm font-semibold truncate">
                                        {user.name}
                                    </span>
                                    <span className="text-xs font-mono text-muted-foreground truncate">
                                        {user.email}
                                    </span>
                                </div>
                            </div>

                            <Button
                                size="sm"
                                variant="outline"
                                className="rounded-full text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive shrink-0 cursor-pointer"
                                disabled={isCancelling}
                                onClick={() => handleCancelInvite(user._id)}
                            >
                                {isCancelling ? (
                                    <>
                                        <Loader2Icon className="h-3.5 w-3.5 animate-spin mr-1.5" />
                                        Revoking
                                    </>
                                ) : (
                                    "Revoke"
                                )}
                            </Button>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
