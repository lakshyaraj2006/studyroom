import { useState } from "react";
import type { SignInUserCredentials } from "@/interfaces/signin-user-credentials";
import { Input } from "../../components/ui/input";
import { Eye, EyeOff, HelpCircleIcon, LogInIcon, Sparkles, UserPlus2Icon, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardContent } from "../../components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { Link } from "react-router-dom";
import SEO from "@/components/seo.component";
import GoogleLoginButton from "@/components/GoogleLoginButton";

export default function SignIn() {
    const { signin, setAuthToken, setUsrInfo } = useAuth();
    const [loading, setLoading] = useState(false);
    const [credentials, setCredentials] = useState<SignInUserCredentials>({
        identifier: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCredentials(credentials => ({ ...credentials, [e.target.name]: e.target.value }));
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { success, message, data: { accessToken, id, username, avatar, handle } } = await signin(credentials);
            if (success) {
                toast.success(message, { duration: 2000 });
                setCredentials({
                    identifier: "",
                    password: ""
                });

                setTimeout(() => {
                    setAuthToken(accessToken);
                    setUsrInfo({ id, username, avatar, handle });
                }, 2000);
            } else {
                toast.error(message, { duration: 2000 });
            }
        } catch (error) {
            if (error instanceof AxiosError) {
                const { message } = error.response?.data;
                toast.error(message, { duration: 2000 });
            } else {
                toast.error((error as any).message, { duration: 2000 });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-12 bg-studio-mesh transition-colors duration-300">
            <SEO
                title="Sign In"
                description="Sign in to your StudyRoom account to collaborate with peers, book focused study rooms, and manage your active learning spaces."
                keywords="sign in, login, studyroom, user login"
            />

            {/* Left Brand Showcase Panel */}
            <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-10 bg-gradient-to-br from-primary via-violet-600 to-indigo-800 text-white overflow-hidden">
                <div className="absolute inset-0 bg-dot-matrix opacity-20 pointer-events-none" />
                <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-fuchsia-400/20 blur-3xl pointer-events-none" />

                <Link to="/" className="relative z-10 flex items-center gap-2.5 w-fit">
                    <div className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
                        <Sparkles size={18} />
                    </div>
                    <span className="font-display text-xl font-bold tracking-tight">StudyRoom</span>
                </Link>

                <div className="relative z-10 space-y-6 max-w-md">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-medium">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Welcome Back to Focus</span>
                    </div>
                    <h2 className="font-display text-4xl font-bold leading-tight">
                        Step back into your quiet study corner.
                    </h2>
                    <p className="text-sm text-white/80 leading-relaxed">
                        Reconnect with your study rooms, run Pomodoro focus blocks, and collaborate with peers without distractions.
                    </p>

                    <div className="space-y-3 pt-2">
                        {[
                            "Real-time room discussions & presence",
                            "Public halls & private invite-only spaces",
                            "Built-in focus timer for deep sessions"
                        ].map((item) => (
                            <div key={item} className="flex items-center gap-2.5 text-sm text-white/90">
                                <CheckCircle2 size={16} className="text-cyan-300 shrink-0" />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative z-10 text-xs font-mono text-white/65">
                    STUDYROOM STUDIO · FOCUS TOGETHER
                </div>
            </div>

            {/* Right Auth Card Panel */}
            <div className="lg:col-span-7 relative flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
                <div className="absolute inset-0 bg-dot-matrix opacity-35 pointer-events-none" />

                <Card className="relative z-10 w-full max-w-md glass-surface rounded-3xl p-2 sm:p-4">
                    <CardHeader className="space-y-2 pb-4 text-center">
                        <Link to="/" className="lg:hidden mx-auto inline-flex items-center gap-2 mb-1">
                            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-cyan-500 text-white flex items-center justify-center">
                                <Sparkles size={16} />
                            </div>
                            <span className="font-display text-lg font-bold">StudyRoom</span>
                        </Link>
                        <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                            Welcome <span className="text-gradient-studio">Back</span>
                        </h1>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                            Sign in to your StudyRoom account to continue
                        </p>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label htmlFor="identifier" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                                    Identifier
                                </label>
                                <Input
                                    type="text"
                                    name="identifier"
                                    id="identifier"
                                    placeholder="Username or Email"
                                    onChange={handleChange}
                                    className="h-11 rounded-xl border-border/60 bg-background/70 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label htmlFor="password" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                                    Password
                                </label>
                                <div className="relative">
                                    <Input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        id="password"
                                        placeholder="Password"
                                        onChange={handleChange}
                                        className="h-11 rounded-xl border-border/60 bg-background/70 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200 pr-10"
                                    />
                                    <button
                                        id="password-toggle-btn"
                                        type="button"
                                        onClick={() => setShowPassword(v => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <Button
                                id="signin-submit-btn"
                                type="submit"
                                className="w-full h-11 flex items-center justify-center gap-2 cursor-pointer rounded-full bg-gradient-to-r from-primary to-violet-600 text-white font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/35 active:scale-[0.99] transition-all duration-300"
                                disabled={loading}
                            >
                                {
                                    loading ? <><Spinner /> Signing in...</>
                                        : <><LogInIcon size={16} /> Sign In</>
                                }
                            </Button>
                        </form>

                        <div className="relative py-1">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-border/60" />
                            </div>
                            <div className="relative flex justify-center text-[10px] font-mono uppercase">
                                <span className="bg-card px-2.5 text-muted-foreground">or continue with</span>
                            </div>
                        </div>

                        <GoogleLoginButton />

                        <div className="flex gap-4 w-full items-center justify-between mt-4 pt-4 border-t border-border/50 text-xs">
                            <Link id="forgot-password-link" to="/auth/forgot-password" className="text-muted-foreground hover:text-primary transition-colors flex gap-1.5 items-center">
                                <HelpCircleIcon size={14} /> Forgot Password?
                            </Link>
                            <Link id="signup-link" to="/auth/signup" className="text-primary hover:underline transition-colors flex gap-1.5 items-center font-semibold">
                                <UserPlus2Icon size={14} /> Create Account
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
