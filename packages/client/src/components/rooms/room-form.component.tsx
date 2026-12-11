import { useEffect, useRef, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
    Field,
    FieldLabel,
    FieldDescription,
    FieldError,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { AxiosError, type AxiosResponse } from "axios"
import axiosInstance from "@/lib/api"
import { useAuth } from "@/hooks/useAuth"
import { type ServerResponse } from "@/interfaces/server-response"
import { useNavigate } from "react-router-dom"
import type { Room } from "@/interfaces/room"
import { toast } from "sonner"
import { Globe, Hash, ImagePlus, Loader2Icon, Lock, PlusIcon } from "lucide-react"
import { RoomFormSchema, type RoomFormValues } from "@/schemas/RoomFormSchema"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
import { cn } from "@/lib/utils"

function getError(error: any) {
    return error ? [error] : []
}

export type RoomFormProps = {
    initialData?: Room | undefined,
    roomId?: string
}

export default function RoomForm({ initialData, roomId }: RoomFormProps) {
    const { authToken } = useAuth();
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(initialData?.room_image || null);

    const {
        register,
        handleSubmit,
        control,
        reset,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<RoomFormValues>({
        resolver: zodResolver(RoomFormSchema),
        mode: "all",
        defaultValues: {
            name: "",
            tagline: "",
            topics: "",
            access_type: "public",
            image: undefined,
        },
    })

    const watchedTopics = watch("topics");
    const watchedImage = watch("image");

    useEffect(() => {
        const file = watchedImage?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            return () => URL.revokeObjectURL(url);
        } else if (initialData?.room_image) {
            setPreviewUrl(initialData.room_image);
        } else {
            setPreviewUrl(null);
        }
    }, [watchedImage, initialData?.room_image]);

    useEffect(() => {
        if (initialData) {
            reset({
                name: initialData.room_name,
                tagline: initialData.room_tagline,
                topics: initialData.room_topics.join(", "),
                access_type: initialData.access_type,
                image: undefined,
            })
        }
    }, [initialData, reset])

    const parsedTopicPills = (watchedTopics || "")
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

    const onSubmit = async (data: RoomFormValues) => {
        if (isSubmitting) return

        try {
            const formData = new FormData()

            formData.append("name", data.name)
            formData.append("tagline", data.tagline)

            const formattedTopics = data.topics.replace(/,+/g, ",")
                .split(",")
                .map(t => t.trim().toLowerCase())
                .filter(Boolean)

            formData.append("topics", JSON.stringify(formattedTopics))

            const file = data.image?.[0]
            if (file) {
                formData.append("image", file)
            }

            formData.append("access_type", data.access_type)

            let response: AxiosResponse<ServerResponse<Room>>;

            if (roomId) {
                response = await axiosInstance.patch<ServerResponse<Room>>(
                    `/rooms/${roomId}`,
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${authToken}`,
                        },
                    }
                )
            } else {
                response = await axiosInstance.post<ServerResponse<Room>>(
                    "/rooms",
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${authToken}`,
                        },
                    }
                )
            }

            const { success, message } = response.data

            success ? toast.success(message) : toast.error(message)

            if (success) {
                reset()
                navigate("/rooms")
            }
        } catch (error: any) {
            if (error instanceof AxiosError) {
                toast.error(error?.response?.data?.message)
            } else {
                toast.error(error.message)
            }
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="name" className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    Room Name
                </FieldLabel>
                <Input
                    id="name"
                    placeholder="e.g. DSA Prep Room"
                    className="h-11 rounded-xl bg-background/70 border-border/60"
                    {...register("name")}
                    aria-invalid={!!errors.name}
                />
                <FieldError errors={getError(errors.name)} />
            </Field>

            <Field data-invalid={!!errors.tagline}>
                <FieldLabel htmlFor="tagline" className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    Room Tagline
                </FieldLabel>
                <Input
                    id="tagline"
                    placeholder="A calm place to grind algorithms daily"
                    className="h-11 rounded-xl bg-background/70 border-border/60"
                    {...register("tagline")}
                    aria-invalid={!!errors.tagline}
                />
                <FieldError errors={getError(errors.tagline)} />
            </Field>

            <Field data-invalid={!!errors.topics}>
                <FieldLabel htmlFor="topics" className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    Room Tags
                </FieldLabel>
                <Input
                    id="topics"
                    placeholder="python, java, node"
                    className="h-11 rounded-xl bg-background/70 border-border/60"
                    {...register("topics")}
                    aria-invalid={!!errors.topics}
                />
                {parsedTopicPills.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {parsedTopicPills.map((t, i) => (
                            <span
                                key={`${t}-${i}`}
                                className="inline-flex items-center gap-0.5 text-[11px] font-mono px-2 py-0.5 rounded-md bg-primary/10 text-primary"
                            >
                                <Hash size={10} />
                                {t}
                            </span>
                        ))}
                    </div>
                ) : (
                    <FieldDescription>
                        Separate topics with commas to help learners discover your room
                    </FieldDescription>
                )}
                <FieldError errors={getError(errors.topics)} />
            </Field>

            <Field>
                <FieldLabel htmlFor="image" className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    Cover Image
                </FieldLabel>

                <div className="space-y-3">
                    {previewUrl && (
                        <div className="relative h-32 w-full rounded-2xl overflow-hidden border border-border/60 bg-muted">
                            <img
                                src={previewUrl}
                                alt="Room cover preview"
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-[10px] font-mono text-white">
                                Cover Preview
                            </div>
                        </div>
                    )}

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-border/80 bg-muted/30 hover:border-primary/50 hover:bg-primary/5 transition cursor-pointer"
                    >
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                            <ImagePlus size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-foreground">
                                {watchedImage?.[0]?.name || "Choose a cover image"}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                                Optional · PNG, JPG or WEBP
                            </p>
                        </div>
                    </div>

                    <Input
                        id="image"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        {...register("image")}
                        ref={(e) => {
                            register("image").ref(e)
                            fileInputRef.current = e
                        }}
                    />
                </div>
            </Field>

            <Field>
                <FieldLabel className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    Access Visibility
                </FieldLabel>

                <Controller
                    control={control}
                    name="access_type"
                    render={({ field }) => (
                        <RadioGroup
                            value={field.value}
                            onValueChange={field.onChange}
                            className="grid grid-cols-2 gap-3"
                        >
                            <label
                                htmlFor="public"
                                className={cn(
                                    "flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all",
                                    field.value === "public"
                                        ? "border-primary bg-primary/8 shadow-xs"
                                        : "border-border/60 bg-background/60 hover:border-border"
                                )}
                            >
                                <RadioGroupItem value="public" id="public" className="mt-0.5" />
                                <div className="space-y-0.5">
                                    <div className="text-sm font-semibold flex items-center gap-1.5 text-foreground">
                                        <Globe size={13} className="text-emerald-500" />
                                        Public
                                    </div>
                                    <p className="text-[11px] text-muted-foreground">
                                        Listed for anyone to join
                                    </p>
                                </div>
                            </label>

                            <label
                                htmlFor="private"
                                className={cn(
                                    "flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all",
                                    field.value === "private"
                                        ? "border-primary bg-primary/8 shadow-xs"
                                        : "border-border/60 bg-background/60 hover:border-border"
                                )}
                            >
                                <RadioGroupItem value="private" id="private" className="mt-0.5" />
                                <div className="space-y-0.5">
                                    <div className="text-sm font-semibold flex items-center gap-1.5 text-foreground">
                                        <Lock size={13} className="text-amber-500" />
                                        Private
                                    </div>
                                    <p className="text-[11px] text-muted-foreground">
                                        Invite-only access
                                    </p>
                                </div>
                            </label>
                        </RadioGroup>
                    )}
                />
            </Field>

            <Button
                type="submit"
                className="flex items-center justify-center gap-2 w-full h-11 rounded-full bg-gradient-to-r from-primary to-violet-600 text-white font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/35 cursor-pointer"
                disabled={isSubmitting}
            >
                {isSubmitting ? (
                    <>
                        <Loader2Icon className="animate-spin h-4 w-4" />
                        <span>{roomId ? "Updating" : "Creating"} Room...</span>
                    </>
                ) : (
                    <>
                        <PlusIcon className="h-4 w-4" />
                        <span>{roomId ? "Update" : "Create"} Room</span>
                    </>
                )}
            </Button>
        </form>
    )
}
