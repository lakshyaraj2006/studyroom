import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Profile } from "@/interfaces/profile"
import { useDebounce } from "@/hooks/use-debounce"
import { AxiosError } from "axios"
import { toast } from "sonner"
import axiosInstance from "@/lib/api"
import { type ServerResponse } from "@/interfaces/server-response"
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "../ui/avatar"
import {
    Loader2Icon,
    Search,
    UserPlus2Icon,
} from "lucide-react"
import RoomInvitationsComponent from "./invitations.component"

type User = Pick<
    Profile,
    "_id" | "name" | "email" | "avatar"
>

type InviteModalProps = {
    roomId: string
    authToken: string
    ownerEmail: string
    trigger?: React.ReactNode
}

export default function InviteModal({
    roomId,
    authToken,
    ownerEmail,
    trigger,
}: InviteModalProps) {
    const [queryString, setQueryString] = useState("")
    const [users, setUsers] = useState<User[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const [invitingEmail, setInvitingEmail] = useState<string | null>(null)
    const [refreshInvitations, setRefreshInvitations] = useState(0)

    const debouncedQuery = useDebounce(queryString)

    useEffect(() => {
        if (debouncedQuery.trim().length < 2) {
            setUsers([])
            return
        }

        const controller = new AbortController()

        const searchUsers = async () => {
            setIsSearching(true)

            try {
                const res = await axiosInstance.get<
                    ServerResponse<User[]>
                >(`/rooms/${roomId}/invitable-users`, {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                    params: {
                        q: debouncedQuery,
                    },
                    signal: controller.signal,
                })

                setUsers(res.data.data)
            } catch (error: any) {
                if (error.name !== "AbortError") {
                    if (error instanceof AxiosError) {
                        toast.error(
                            error?.response?.data?.message
                        )
                    } else {
                        toast.error(error.message)
                    }
                }
            } finally {
                setIsSearching(false)
            }
        }

        searchUsers()

        return () => controller.abort()
    }, [debouncedQuery])

    const sendInvite = async (userEmail: string) => {
        if (
            userEmail === ownerEmail ||
            invitingEmail
        )
            return

        setInvitingEmail(userEmail)

        try {
            const res = await axiosInstance.post<
                ServerResponse<null>
            >(
                `/rooms/${roomId}/invitations`,
                { email: userEmail },
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            )

            const { success, message } = res.data;

            if (success) {
                toast.success(message)
                setUsers((prev) => prev.filter((user) => user.email !== userEmail))
                setRefreshInvitations((prev) => prev + 1)
            } else {
                toast.error(message)
            }
        } catch (error: any) {
            if (error instanceof AxiosError) toast.error(error?.response?.data?.message);
            else toast.error(error.message || "Something went wrong")

        } finally {
            setInvitingEmail(null)
        }
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                {trigger || (
                    <Button className="flex items-center gap-2 rounded-full">
                        <UserPlus2Icon className="h-4 w-4" />
                        <span>Invite Users</span>
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="sm:max-w-md md:max-w-xl rounded-3xl p-0 overflow-hidden border-border/60 bg-card/95 backdrop-blur-xl">
                <div className="border-b border-border/50 px-6 py-5 bg-muted/30">
                    <DialogHeader className="space-y-1.5">
                        <DialogTitle className="font-display text-xl font-bold flex items-center gap-2">
                            <span className="p-1.5 rounded-xl bg-primary/12 text-primary">
                                <UserPlus2Icon className="h-4 w-4" />
                            </span>
                            Invite Peers to Room
                        </DialogTitle>
                        <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                            Search learners by name or email to send a direct 24-hour room invitation.
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <div className="space-y-5 px-6 py-5">
                    <Field className="space-y-2">
                        <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                            Search Users
                        </Label>
                        <div className="relative">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                            <Input
                                placeholder="Type at least 2 characters (name or email)..."
                                value={queryString}
                                onChange={(e) =>
                                    setQueryString(e.target.value)
                                }
                                className="h-11 pl-10 rounded-xl bg-background/70 border-border/60"
                            />
                        </div>
                    </Field>

                    {isSearching && (
                        <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                            <Loader2Icon className="h-4 w-4 animate-spin text-primary" />
                            Searching learners...
                        </div>
                    )}

                    {debouncedQuery.length >= 2 && !isSearching && users.length === 0 && (
                        <div className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
                            No matching users found
                        </div>
                    )}

                    {users.length > 0 && (
                        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                            {users.map((user) => {
                                const isOwner = user.email === ownerEmail
                                const isInviting = invitingEmail === user.email

                                return (
                                    <div
                                        key={user._id}
                                        className="flex items-center justify-between rounded-2xl border border-border/60 bg-background/80 p-3 transition-all hover:border-primary/35 hover:bg-muted/40"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <Avatar className="h-10 w-10 ring-1 ring-primary/15 shrink-0">
                                                <AvatarImage
                                                    src={user.avatar || "/user.png"}
                                                />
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
                                            type="button"
                                            size="sm"
                                            className="rounded-full px-4 shrink-0 cursor-pointer"
                                            variant={isOwner ? "secondary" : "default"}
                                            disabled={isOwner || isInviting}
                                            onClick={() => sendInvite(user.email)}
                                        >
                                            {isOwner ? (
                                                "Owner"
                                            ) : isInviting ? (
                                                <div className="flex items-center gap-1.5">
                                                    <Loader2Icon className="h-3.5 w-3.5 animate-spin" />
                                                    Inviting
                                                </div>
                                            ) : (
                                                "Invite"
                                            )}
                                        </Button>
                                    </div>
                                )
                            })}
                        </div>
                    )}

                    <RoomInvitationsComponent
                        roomId={roomId}
                        authToken={authToken}
                        refreshKey={refreshInvitations}
                    />
                </div>
            </DialogContent>
        </Dialog>
    )
}
