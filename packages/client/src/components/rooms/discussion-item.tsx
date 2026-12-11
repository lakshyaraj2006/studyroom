import { useState, type ReactNode } from "react";
import { type IDiscussion } from "@/interfaces/discussion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
    Edit2Icon,
    Trash2Icon,
    XIcon,
    CheckIcon,
    Loader2Icon,
    Sparkles,
    Copy,
    Check,
    Reply,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { ReplyTarget } from "./discussion-input";

interface DiscussionItemProps {
    item: IDiscussion;
    currentUserId?: string;
    isRoomCreator: boolean;
    creatorId?: string;
    onSave: (discussionId: string, newContent: string) => Promise<void>;
    onDelete: (discussionId: string) => Promise<void>;
    onReply?: (target: ReplyTarget) => void;
    isGrouped?: boolean;
    senderActive?: boolean;
}

const formatAbsoluteTime = (dateString: string) => {
    try {
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
        return "";
    }
};

const formatFullDateTime = (dateString: string) => {
    try {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const isToday = date.toDateString() === today.toDateString();
        const isYesterday = date.toDateString() === yesterday.toDateString();

        const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        if (isToday) return `Today at ${timeStr}`;
        if (isYesterday) return `Yesterday at ${timeStr}`;

        return `${date.toLocaleDateString()} ${timeStr}`;
    } catch {
        return "";
    }
};

function renderInlineTokens(text: string): ReactNode[] {
    const tokenRegex = /(https?:\/\/[^\s]+|`[^`]+`)/g;
    const parts = text.split(tokenRegex);

    return parts.map((part, idx) => {
        if (/^https?:\/\/[^\s]+$/.test(part)) {
            return (
                <a
                    key={idx}
                    href={part}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline underline-offset-2 hover:opacity-80 break-all"
                >
                    {part}
                </a>
            );
        }
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
            return (
                <code
                    key={idx}
                    className="font-mono text-[13px] px-1.5 py-0.5 rounded-md bg-muted border border-border/60 text-foreground"
                >
                    {part.slice(1, -1)}
                </code>
            );
        }
        return part;
    });
}

function renderMessageBody(content: string): ReactNode {
    const lines = content.split("\n");
    const quoteLines: string[] = [];
    let bodyStartIndex = 0;

    while (bodyStartIndex < lines.length && lines[bodyStartIndex].startsWith("> ")) {
        quoteLines.push(lines[bodyStartIndex].slice(2));
        bodyStartIndex++;
    }

    // Skip single blank separator line between quote and message body
    if (quoteLines.length > 0 && bodyStartIndex < lines.length && lines[bodyStartIndex].trim() === "") {
        bodyStartIndex++;
    }

    const bodyText = lines.slice(bodyStartIndex).join("\n");

    return (
        <div className="space-y-1.5">
            {quoteLines.length > 0 && (
                <div className="border-l-2 border-primary/60 bg-muted/50 rounded-r-lg px-3 py-1.5 text-xs text-muted-foreground leading-relaxed">
                    {quoteLines.map((q, i) => (
                        <div key={i} className="break-words">
                            {renderInlineTokens(q)}
                        </div>
                    ))}
                </div>
            )}
            {bodyText && (
                <p className="text-[15px] text-foreground/90 leading-relaxed break-words whitespace-pre-wrap">
                    {renderInlineTokens(bodyText)}
                </p>
            )}
        </div>
    );
}

export default function DiscussionItem({
    item,
    currentUserId,
    isRoomCreator,
    creatorId,
    onSave,
    onDelete,
    onReply,
    isGrouped = false,
    senderActive = false
}: DiscussionItemProps) {
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState(item.content);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const isAuthor = currentUserId === item.user._id;
    const isHostMessage = creatorId === item.user._id;
    const canDelete = isAuthor || isRoomCreator;

    const handleStartEdit = () => {
        setIsEditing(true);
        setEditContent(item.content);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditContent(item.content);
    };

    const handleSave = async () => {
        if (!editContent.trim()) return;
        setLoading(true);
        try {
            await onSave(item._id, editContent);
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to save edit", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(item.content);
        setCopied(true);
        toast.success("Message copied");
        setTimeout(() => setCopied(false), 1500);
    };

    const hoverToolbar = !isEditing && (
        <div className="absolute right-3 top-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center gap-0.5 bg-popover/95 backdrop-blur-md border border-border/50 rounded-lg shadow-xs p-0.5 z-10 shrink-0">
            {currentUserId && onReply && (
                <button
                    onClick={() =>
                        onReply({
                            id: item._id,
                            authorName: item.user.name,
                            authorHandle: item.user.handle,
                            content: item.content,
                        })
                    }
                    className="h-7 w-7 rounded-md hover:bg-muted text-muted-foreground hover:text-primary flex items-center justify-center cursor-pointer transition"
                    title="Reply to message"
                >
                    <Reply className="h-3.5 w-3.5" />
                </button>
            )}
            <button
                onClick={handleCopy}
                className="h-7 w-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer transition"
                title="Copy message"
            >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            {currentUserId && isAuthor && (
                <button
                    onClick={handleStartEdit}
                    className="h-7 w-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer transition"
                    title="Edit message"
                >
                    <Edit2Icon className="h-3.5 w-3.5" />
                </button>
            )}
            {currentUserId && canDelete && (
                <button
                    onClick={() => onDelete(item._id)}
                    className="h-7 w-7 rounded-md hover:bg-rose-500/10 text-muted-foreground hover:text-rose-600 flex items-center justify-center cursor-pointer transition"
                    title="Delete message"
                >
                    <Trash2Icon className="h-3.5 w-3.5" />
                </button>
            )}
        </div>
    );

    if (isGrouped && !isEditing) {
        return (
            <div className="group relative flex items-start py-1 hover:bg-muted/40 rounded-lg px-3 transition-colors duration-100 min-w-0">
                <div className="w-10 shrink-0 select-none text-[10px] text-muted-foreground/45 opacity-0 group-hover:opacity-100 flex items-center justify-center font-mono h-6 mt-0.5">
                    {formatAbsoluteTime(item.createdAt)}
                </div>

                <div className="flex-1 min-w-0 pl-3.5">
                    {renderMessageBody(item.content)}
                    {item.isEdited && (
                        <span className="text-[10px] text-muted-foreground/60 font-mono select-none" title="Edited message">
                            (edited)
                        </span>
                    )}
                </div>

                {hoverToolbar}
            </div>
        );
    }

    return (
        <div className="group relative flex items-start pt-3.5 pb-1 hover:bg-muted/40 rounded-lg px-3 transition-colors duration-100 min-w-0">
            {/* Avatar */}
            <div className="w-10 shrink-0 flex items-start justify-center pt-0.5">
                <div
                    className="relative cursor-pointer"
                    onClick={() => navigate(`/profile/${item.user.handle}`)}
                >
                    <Avatar className="h-9 w-9 select-none ring-1 ring-primary/15">
                        <AvatarImage src={item.user.avatar || "/user.png"} />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                            {item.user.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <span className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full border-2 border-card ${
                        senderActive ? "bg-emerald-500" : "bg-zinc-400"
                    }`} />
                </div>
            </div>

            {/* Header & Body */}
            <div className="flex-1 min-w-0 pl-3.5 flex flex-col">
                <div className="flex items-center flex-wrap gap-1.5 mb-1 select-none">
                    <span
                        onClick={() => navigate(`/profile/${item.user.handle}`)}
                        className="text-sm font-semibold text-foreground hover:text-primary hover:underline cursor-pointer"
                    >
                        {item.user.name}
                    </span>
                    {isHostMessage && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[9px] font-mono font-bold">
                            <Sparkles className="h-2.5 w-2.5" />
                            HOST
                        </span>
                    )}
                    <span className="text-[11px] text-muted-foreground truncate font-mono">
                        @{item.user.handle}
                    </span>
                    <span className="text-[11px] text-muted-foreground/60 font-medium ml-1">
                        {formatFullDateTime(item.createdAt)}
                    </span>
                </div>

                {isEditing ? (
                    <div className="space-y-1.5 pt-1 max-w-2xl">
                        <Textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="w-full text-sm min-h-[60px] bg-background border border-border/70 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl p-2.5 resize-none text-foreground leading-relaxed"
                            disabled={loading}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSave();
                                } else if (e.key === "Escape") {
                                    handleCancelEdit();
                                }
                            }}
                        />
                        <div className="flex gap-1.5 justify-end">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCancelEdit}
                                className="h-7 px-2.5 text-[11px] cursor-pointer rounded-lg"
                                disabled={loading}
                            >
                                <XIcon className="h-3 w-3 mr-1" />
                                Cancel
                            </Button>
                            <Button
                                size="sm"
                                onClick={handleSave}
                                className="h-7 px-2.5 text-[11px] cursor-pointer rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground font-medium"
                                disabled={loading || !editContent.trim()}
                            >
                                {loading ? (
                                    <Loader2Icon className="animate-spin h-3 w-3 mr-1" />
                                ) : (
                                    <CheckIcon className="h-3 w-3 mr-1" />
                                )}
                                Save
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div>
                        {renderMessageBody(item.content)}
                        {item.isEdited && (
                            <span className="text-[10px] text-muted-foreground/60 font-mono select-none" title="Edited message">
                                (edited)
                            </span>
                        )}
                    </div>
                )}
            </div>

            {hoverToolbar}
        </div>
    );
}
