import { useEffect, useState } from "react";
import { ArrowUp, MapPin, Sparkles } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Footer() {
    const [showTop, setShowTop] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [location.pathname]);

    useEffect(() => {
        const handleScroll = () => {
            setShowTop(window.scrollY > 300);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <footer className="relative border-t border-border/50 bg-card/40 backdrop-blur-md transition-colors duration-300 overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

            <div className="max-w-7xl mx-auto px-6 py-14 grid gap-10 md:grid-cols-12 items-start">
                {/* Brand */}
                <div className="md:col-span-4 space-y-4">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-violet-500 to-cyan-500 text-white shadow-sm">
                            <Sparkles size={16} />
                        </div>
                        <h3 className="font-display text-xl font-bold tracking-tight text-foreground">
                            Study<span className="text-gradient-studio">Room</span>
                        </h3>
                    </div>

                    <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
                        A collaborative study studio built for deep focus sessions, live discussion boards, and distraction-free accountability.
                    </p>

                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Live Real-Time Rooms Active</span>
                    </div>
                </div>

                {/* Links */}
                <div className="md:col-span-4 flex gap-16 justify-start md:justify-center">
                    <div>
                        <h4 className="text-xs font-mono font-semibold tracking-widest text-foreground uppercase mb-4">
                            Explore
                        </h4>
                        <ul className="space-y-2.5 text-sm text-muted-foreground">
                            <li className="hover:text-primary transition-colors cursor-pointer" onClick={() => navigate("/")}>Home</li>
                            <li className="hover:text-primary transition-colors cursor-pointer" onClick={() => navigate("/about")}>About</li>
                            <li className="hover:text-primary transition-colors cursor-pointer" onClick={() => navigate("/rooms")}>Study Rooms</li>
                            <li className="hover:text-primary transition-colors cursor-pointer" onClick={() => navigate("/contact")}>Contact</li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-xs font-mono font-semibold tracking-widest text-foreground uppercase mb-4">
                            Legal
                        </h4>
                        <ul className="space-y-2.5 text-sm text-muted-foreground">
                            <li className="hover:text-primary transition-colors cursor-pointer" onClick={() => navigate("/privacy")}>Privacy Policy</li>
                            <li className="hover:text-primary transition-colors cursor-pointer" onClick={() => navigate("/terms")}>Terms of Use</li>
                        </ul>
                    </div>
                </div>

                {/* Map */}
                <div className="md:col-span-4 relative w-full h-[180px] rounded-2xl overflow-hidden border border-border/60 shadow-md group">
                    <iframe
                        title="map"
                        src="https://www.google.com/maps?q=Bhubaneswar&output=embed"
                        className="w-full h-full border-0 filter grayscale contrast-110 dark:invert dark:opacity-80 group-hover:grayscale-0 transition-all duration-500"
                        loading="lazy"
                    />
                    <div className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-background/90 backdrop-blur-md border border-border/60 text-[11px] font-medium text-foreground shadow-sm">
                        <MapPin size={12} className="text-primary" />
                        <span>Bhubaneswar, IN</span>
                    </div>
                </div>
            </div>

            {/* Bottom */}
            <div className="border-t border-border/40 py-5 px-6">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>© {new Date().getFullYear()} StudyRoom. Crafted for deep learners.</span>
                    <span className="font-mono text-[11px] opacity-80">FOCUS · COLLABORATE · SHIP</span>
                </div>
            </div>

            {/* Back to Top */}
            {showTop && (
                <button
                    onClick={scrollToTop}
                    className="fixed bottom-6 right-6 p-3 rounded-full bg-gradient-to-br from-primary to-violet-600 text-white shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1 active:scale-95 transition-all duration-300 cursor-pointer z-50"
                    aria-label="Back to top"
                >
                    <ArrowUp size={18} />
                </button>
            )}
        </footer>
    );
}
