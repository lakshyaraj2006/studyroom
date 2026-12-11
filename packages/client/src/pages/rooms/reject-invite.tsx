import { useAuth } from "@/hooks/useAuth";
import { type ServerResponse } from "@/interfaces/server-response";
import axiosInstance from "@/lib/api";
import { cn } from "@/lib/utils";
import { AxiosError } from "axios";
import {
    Loader2Icon,
    CheckCircle2,
    XCircle,
    Sparkles
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import SEO from "@/components/seo.component";

export default function RejectRoomInvite() {
    const { roomId, inviteToken } = useParams();
    const [res, setRes] = useState({
        success: false,
        message: "",
    });
    const [loading, setLoading] = useState(true);

    const { authToken } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        acceptInvite();
    }, []);

    const acceptInvite = async () => {
        setLoading(true);

        try {
            const response = await axiosInstance.delete<ServerResponse<null>>(
                `/rooms/${roomId}/invitations/${inviteToken}`,
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );

            const { success, message } = response.data;

            setRes({ success, message });

            if (success) {
                setTimeout(() => navigate(`/rooms`), 1200);
            }
        } catch (error: any) {
            if (error instanceof AxiosError) {
                setRes({
                    success: false,
                    message:
                        error.response?.data.message ||
                        "Failed to reject invite",
                });
            } else {
                toast.error(error.message || "Something went wrong");
            }
        } finally {
            setLoading(false);
        }
    };

    const StatusIcon = loading
        ? Loader2Icon
        : res.success
            ? CheckCircle2
            : XCircle;

    return (
        <div className="min-h-screen bg-studio-mesh flex items-center justify-center px-6 transition-colors duration-300 relative overflow-hidden">
            <SEO
                title="Reject Invitation"
                description="Decline study room invitation on StudyRoom."
                keywords="reject invitation, decline invite, studyroom"
            />
            <div className="absolute inset-0 bg-dot-matrix opacity-35 pointer-events-none" />

            <div className="relative z-10 w-full max-w-md rounded-3xl glass-surface p-8">
                <div className="flex flex-col items-center text-center space-y-6">
                    <div
                        className={cn(
                            "rounded-2xl p-4",
                            loading && "bg-primary/10",
                            res.success && "bg-emerald-500/10",
                            !loading && !res.success && "bg-destructive/10"
                        )}
                    >
                        <StatusIcon
                            className={cn(
                                "h-8 w-8",
                                loading && "animate-spin text-primary",
                                res.success && "text-emerald-500",
                                !loading &&
                                !res.success &&
                                "text-destructive"
                            )}
                        />
                    </div>

                    <div className="space-y-2">
                        <h1 className="font-display text-2xl font-bold text-foreground">
                            {loading
                                ? "Declining Invite"
                                : res.success
                                    ? "Invite Declined"
                                    : "Unable to Decline"}
                        </h1>

                        <p className="text-sm text-muted-foreground leading-relaxed">
                            {loading
                                ? "We're verifying your invitation and updating your status."
                                : res.message}
                        </p>
                    </div>

                    {loading && (
                        <div className="flex items-center gap-2 text-xs font-mono text-primary font-medium">
                            <Sparkles className="h-4 w-4" />
                            Almost there...
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
