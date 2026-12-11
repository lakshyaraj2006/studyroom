import { NavLink, useNavigate } from "react-router-dom";
import { UserDropdown } from "./user-dropdown";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "./ui/button";
import { LogInIcon, Plus, Sparkles } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "./theme-toggle";

export const navLinks = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/about" },
    { name: "Rooms", href: "/rooms" },
    { name: "Contact Us", href: "/contact" },
];

export default function Navbar() {
    const { authToken } = useAuth();
    const navigate = useNavigate();

    return (
        <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/75 backdrop-blur-xl transition-colors duration-300">
            <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
                {/* Left */}
                <div className="flex items-center gap-3">
                    <div className="md:hidden">
                        <SidebarTrigger />
                    </div>

                    <NavLink
                        to="/"
                        className="group flex items-center gap-2.5 transition-transform active:scale-95"
                    >
                        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-violet-500 to-cyan-500 text-white shadow-md shadow-primary/25 group-hover:shadow-primary/40 transition-all duration-300 group-hover:rotate-3">
                            <Sparkles size={18} className="fill-white/20" />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-display text-lg font-bold tracking-tight leading-none text-foreground">
                                Study<span className="text-gradient-studio">Room</span>
                            </span>
                            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground hidden sm:block mt-0.5">
                                Focus Studio
                            </span>
                        </div>
                    </NavLink>
                </div>

                {/* Center Nav */}
                <nav className="hidden md:flex items-center gap-1 rounded-full bg-muted/60 border border-border/60 p-1 backdrop-blur-md">
                    {navLinks.map((item, idx) => (
                        <NavLink
                            key={idx}
                            to={item.href}
                            end={item.href === "/"}
                            className={({ isActive }) =>
                                `px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                                    isActive
                                        ? "bg-background text-foreground shadow-xs border border-border/50"
                                        : "text-muted-foreground hover:text-foreground hover:bg-background/40"
                                }`
                            }
                        >
                            {item.name}
                        </NavLink>
                    ))}
                </nav>

                {/* Right */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                    {authToken && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate("/rooms/add")}
                            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border-primary/30 bg-primary/5 text-primary hover:bg-primary hover:text-primary-foreground cursor-pointer transition-all duration-200 font-semibold h-9 px-3.5"
                        >
                            <Plus size={15} />
                            <span>New Room</span>
                        </Button>
                    )}

                    <ThemeToggle />

                    {authToken ? (
                        <UserDropdown />
                    ) : (
                        <Button
                            variant="default"
                            onClick={() => navigate("/auth/signin")}
                            className="flex items-center gap-2 cursor-pointer rounded-full px-4 h-9 bg-gradient-to-r from-primary to-violet-600 hover:opacity-95 shadow-md shadow-primary/20 hover:shadow-primary/35 active:scale-95 transition-all font-semibold"
                        >
                            <LogInIcon size={15} />
                            <span>Sign In</span>
                        </Button>
                    )}
                </div>
            </div>
        </header>
    );
}
