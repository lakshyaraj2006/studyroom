import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2Icon, Reply, SendIcon, X } from "lucide-react";

export interface ReplyTarget {
    id: string;
    authorName: string;
    authorHandle: string;
    content: string;
}

interface DiscussionInputProps {
    onSend: (content: string) => Promise<void>;
    channelName?: string;
    replyingTo?: ReplyTarget | null;
    onCancelReply?: () => void;
}

export default function DiscussionInput({
    onSend,
    channelName = "study-hall-chat",
    replyingTo,
    onCancelReply,
}: DiscussionInputProps) {
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (replyingTo) {
            inputRef.current?.focus();
        }
    }, [replyingTo]);

    const handleSend = async () => {
        if (!message.trim()) return;
        setSending(true);
        try {
            let payload = message.trim();
            if (replyingTo) {
                const snippet = replyingTo.content
                    .split("\n")
                    .find((l) => !l.startsWith("> ") && l.trim() !== "")
                    ?.trim() || replyingTo.content.trim();
                const truncated = snippet.length > 120 ? `${snippet.slice(0, 117)}...` : snippet;
                payload = `> @${replyingTo.authorHandle}: ${truncated}\n\n${payload}`;
            }

            await onSend(payload);
            setMessage("");
            onCancelReply?.();
        } catch (error) {
            console.error("Failed to send message", error);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="space-y-2">
            {replyingTo && (
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-muted/60 border border-border/60 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                        <Reply className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span className="font-semibold text-foreground shrink-0">
                            Replying to @{replyingTo.authorHandle}
                        </span>
                        <span className="text-muted-foreground truncate">
                            {replyingTo.content}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={onCancelReply}
                        className="p-0.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer shrink-0"
                        title="Cancel reply"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}

            <div className="flex gap-2.5 items-end">
                <Textarea
                    ref={inputRef}
                    placeholder={`Message #${channelName}...`}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="flex-1 min-h-[48px] max-h-[140px] bg-background border border-border/70 focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary text-foreground placeholder-muted-foreground/60 rounded-xl py-3 px-4 resize-none text-[15px] leading-relaxed"
                    disabled={sending}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                        } else if (e.key === "Escape" && replyingTo) {
                            onCancelReply?.();
                        }
                    }}
                />
                <Button
                    size="icon"
                    onClick={handleSend}
                    className="h-12 w-12 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer shrink-0 transition duration-150 active:scale-95 shadow-sm shadow-primary/15"
                    disabled={sending || !message.trim()}
                    aria-label="Send message"
                >
                    {sending ? (
                        <Loader2Icon className="animate-spin h-4 w-4" />
                    ) : (
                        <SendIcon className="h-4 w-4" />
                    )}
                </Button>
            </div>
        </div>
    );
}
