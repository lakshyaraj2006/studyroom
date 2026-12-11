import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import RoomForm from "@/components/rooms/room-form.component";
import { useAuth } from "@/hooks/useAuth";
import type { Room } from "@/interfaces/room";
import axiosInstance from "@/lib/api";
import type { ServerResponse } from "@/interfaces/server-response";
import { AxiosError } from "axios";
import {
    Loader2Icon,
    SparklesIcon,
    CheckCircle2
} from "lucide-react";
import SEO from "@/components/seo.component";
import NotFoundPage from "../error/NotFound";

type LoadingState =
    | "idle"
    | "fetchingRoom"
    | "updatingRoom";

export default function EditRoom() {
    const { roomId } = useParams();
    const { authToken, usrInfo } = useAuth();

    const [roomDetails, setRoomDetails] = useState<Room | null>(null);
    const [loading, setLoading] = useState<LoadingState>("fetchingRoom");
    const [errorStatus, setErrorStatus] = useState<number | null>(null);

    useEffect(() => {
        if (roomId) {
            fetchRoomDetails();
        }
    }, [roomId, authToken]);

    const fetchRoomDetails = async () => {
        setLoading("fetchingRoom");
        setErrorStatus(null);

        try {
            const headers = authToken
                ? { Authorization: `Bearer ${authToken}` }
                : {};

            const res = await axiosInstance.get<ServerResponse<Room>>(
                `/rooms/${roomId}`,
                { headers }
            );

            setRoomDetails(res.data.data);
        } catch (err) {
            console.error(err);
            if (err instanceof AxiosError) {
                setErrorStatus(err.response?.status ?? 500);
            } else {
                setErrorStatus(500);
            }
        } finally {
            setLoading("idle");
        }
    };

    if (loading === "fetchingRoom") {
        return (
            <div className="min-h-screen bg-studio-mesh flex items-center justify-center px-4">
                <div className="glass-surface rounded-3xl p-10 flex flex-col items-center gap-5 max-w-md w-full">
                    <div className="p-4 rounded-2xl bg-primary/10">
                        <Loader2Icon className="animate-spin text-primary w-8 h-8" />
                    </div>

                    <div className="text-center space-y-2">
                        <h2 className="font-display text-xl font-bold text-foreground">
                            Fetching Room Details
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            Preparing everything for editing...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (errorStatus && errorStatus >= 500) {
        return (
            <NotFoundPage
                embedded
                statusCode={errorStatus}
                title="Unable to load room"
                message="Something went wrong while fetching room settings. Please try again."
                onRetry={fetchRoomDetails}
            />
        );
    }

    if (!roomDetails) {
        return (
            <NotFoundPage
                embedded
                statusCode={errorStatus || 404}
                title="Room not found"
                message="This room may have been removed or the link is invalid."
            />
        );
    }

    if (usrInfo?.id !== roomDetails.room_creator._id) {
        return (
            <NotFoundPage
                embedded
                statusCode={403}
                title="Access restricted"
                message="Only the room creator can modify these room settings."
            />
        );
    }

    return (
        <div className="min-h-screen bg-studio-mesh text-foreground transition-colors duration-300 relative overflow-hidden">
            <SEO
                title={roomDetails ? `Edit ${roomDetails.room_name}` : "Edit Room"}
                description="Modify your study room settings, description, tags, and privacy levels."
                keywords="edit study room, update room details, study group settings"
            />
            <div className="absolute inset-0 bg-dot-matrix opacity-35 pointer-events-none" />

            <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
                <div className="grid lg:grid-cols-12 gap-10 items-start">
                    {/* Left Hero Section */}
                    <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs rounded-full bg-primary/10 border border-primary/20 text-primary font-semibold">
                            <SparklesIcon className="w-3.5 h-3.5" />
                            <span>Refine Your Studio</span>
                        </div>

                        <div className="space-y-4">
                            <h1 className="font-display text-3xl md:text-5xl font-bold leading-[1.1] tracking-tight text-foreground">
                                Shape Your{" "}
                                <span className="text-gradient-studio">
                                    Room Experience
                                </span>
                            </h1>

                            <p className="text-muted-foreground text-base leading-relaxed">
                                Keep your study room fresh, focused, and aligned with your learning goals. Update details, refine topics, and manage visibility.
                            </p>
                        </div>

                        <div className="space-y-3 pt-2">
                            {[
                                "Adjust topics to reflect your current focus",
                                "Refresh the room identity with a new tagline or cover",
                                "Switch visibility between public and invite-only",
                            ].map((point) => (
                                <div key={point} className="flex items-start gap-3 text-sm text-foreground/85">
                                    <CheckCircle2 size={17} className="text-primary shrink-0 mt-0.5" />
                                    <span>{point}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-7 glass-surface rounded-3xl p-6 md:p-8">
                        <div className="mb-6 pb-4 border-b border-border/50 space-y-1">
                            <h2 className="font-display text-2xl font-bold text-foreground">
                                Edit Room Details
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Fine-tune your room settings in just a few moments
                            </p>
                        </div>

                        <RoomForm
                            initialData={roomDetails}
                            roomId={roomId}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
