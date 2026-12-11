import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarImage, AvatarFallback } from "@radix-ui/react-avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import useLogout from "@/hooks/useLogout";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { User, LogOut, ChevronDown, PlusCircle, Compass } from "lucide-react";

export function UserDropdown() {
    const { usrInfo } = useAuth();
    const logout = useLogout();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);

    if (!usrInfo) return null;

    const handleLogout = async () => {
        try {
            await logout();
            toast.success("Signed out successfully");
        } catch (error) {
            if (error instanceof AxiosError) {
                toast.error("Error signing out");
            } else {
                toast.error("Something went wrong");
            }
        }
    };

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>
                <button className="group flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 border border-border/60 bg-background/80 hover:bg-muted/60 hover:border-primary/40 shadow-xs transition-all duration-200 cursor-pointer">
                    <Avatar className="inline-flex w-7 h-7 rounded-full overflow-hidden ring-2 ring-primary/25">
                        <AvatarImage
                            src={usrInfo?.avatar || "/user.png"}
                            className="w-full h-full object-cover"
                        />
                        <AvatarFallback className="w-full h-full flex items-center justify-center bg-primary/10 text-primary text-xs font-bold">
                            {usrInfo?.username?.slice(0, 2).toUpperCase() || "U"}
                        </AvatarFallback>
                    </Avatar>

                    <span className="text-sm font-semibold max-w-28 truncate hidden sm:inline">
                        {usrInfo?.username || "User"}
                    </span>

                    <ChevronDown
                        size={14}
                        className={`text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                className="w-56 p-2 rounded-2xl shadow-xl border border-border/60 bg-popover/95 backdrop-blur-xl"
                align="end"
            >
                <DropdownMenuLabel className="px-2.5 py-2 font-normal">
                    <div className="flex flex-col space-y-0.5">
                        <p className="text-sm font-semibold text-foreground truncate">{usrInfo.username}</p>
                        <p className="text-xs font-mono text-muted-foreground truncate">@{usrInfo.handle}</p>
                    </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator className="my-1" />

                <DropdownMenuItem
                    onClick={() => navigate(`/profile/${usrInfo?.handle}`)}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 cursor-pointer text-sm"
                >
                    <User size={15} className="text-primary" />
                    <span>My Profile</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                    onClick={() => navigate("/rooms")}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 cursor-pointer text-sm"
                >
                    <Compass size={15} className="text-cyan-500" />
                    <span>Browse Rooms</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                    onClick={() => navigate("/rooms/add")}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 cursor-pointer text-sm"
                >
                    <PlusCircle size={15} className="text-violet-500" />
                    <span>Create Study Room</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-1" />

                <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 cursor-pointer text-sm text-destructive focus:text-destructive focus:bg-destructive/10"
                >
                    <LogOut size={15} />
                    <span>Sign Out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
