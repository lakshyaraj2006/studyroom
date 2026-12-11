import { useState } from "react";
import type { SignUpUserCredentials } from "@/interfaces/signup-user-credentials";
import { Input } from "../../components/ui/input";
import PasswordStrength from "../../components/password-strength.component";
import { CheckCircle2, Eye, EyeOff, LockIcon, LogInIcon, RotateCwIcon, Sparkles } from "lucide-react";
import { Card, CardHeader, CardContent } from "../../components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { Spinner } from "@/components/ui/spinner";
import { Link } from "react-router-dom";
import SEO from "@/components/seo.component";
import GoogleLoginButton from "@/components/GoogleLoginButton";

type LoadingAction = "signup" | "verify" | "resend" | null;

export default function SignUp() {
    const { signup, verifyEmail, setAuthToken, resendCode, setUsrInfo } = useAuth();
    const [mode, setMode] = useState<"signup" | "code">("signup");
    const [loadingAction, setLoadingAction] = useState<LoadingAction>(null);
    const [credentials, setCredentials] = useState<SignUpUserCredentials>({
        name: "",
        username: "",
        email: "",
        password: "",
        cpassword: "",
        code: ""
    });
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCredentials(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/\s/g, "");
        setCredentials(prev => ({ ...prev, code: val.slice(0, 6) }));
    };

    const handleSignupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoadingAction("signup");

        try {
            const { success, message } = await signup(credentials);
            if (success) {
                toast.success(message, { duration: 2000 });
                setMode("code");
            } else {
                toast.error(message, { duration: 2000 });
            }
        } catch (error) {
            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message, { duration: 2000 });
            } else {
                toast.error((error as any).message, { duration: 2000 });
            }
        } finally {
            setLoadingAction(null);
        }
    };

    const handleCodeSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoadingAction("verify");

        try {
            const { success, message, data: { accessToken, id, username, avatar, handle } } =
                await verifyEmail(credentials.email, credentials.code);

            if (success) {
                toast.success(message, { duration: 2000 });
                setCredentials({
                    name: "",
                    username: "",
                    email: "",
                    password: "",
                    cpassword: "",
                    code: ""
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
                toast.error(error.response?.data?.message, { duration: 2000 });
            } else {
                toast.error((error as any).message, { duration: 2000 });
            }
        } finally {
            setLoadingAction(null);
        }
    };

    const handleResendCodeSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoadingAction("resend");

        try {
            const { success, message } = await resendCode(credentials.email);
            success ? toast.success(message, { duration: 2000 }) : toast.error(message, { duration: 2000 });
        } catch (error) {
            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message, { duration: 2000 });
            } else {
                toast.error((error as any).message, { duration: 2000 });
            }
        } finally {
            setLoadingAction(null);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-12 bg-studio-mesh transition-colors duration-300">
            <SEO
                title={mode === "signup" ? "Create Account" : "Verify Account"}
                description="Sign up for a StudyRoom account to discover, book, and enjoy collaborative quiet study rooms."
                keywords="sign up, register, create account, studyroom, student registration"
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
                        <span>{mode === "signup" ? "Step 1 of 2 · Account Setup" : "Step 2 of 2 · Email Verification"}</span>
                    </div>
                    <h2 className="font-display text-4xl font-bold leading-tight">
                        Build your most consistent study habit.
                    </h2>
                    <p className="text-sm text-white/80 leading-relaxed">
                        Create your StudyRoom profile in seconds, join subject-focused halls, and stay accountable with live study groups.
                    </p>

                    <div className="space-y-3 pt-2">
                        {[
                            "Create unlimited public or private study rooms",
                            "Invite teammates via secure email links",
                            "Track presence & collaborate in real time"
                        ].map((item) => (
                            <div key={item} className="flex items-center gap-2.5 text-sm text-white/90">
                                <CheckCircle2 size={16} className="text-cyan-300 shrink-0" />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative z-10 text-xs font-mono text-white/65">
                    STUDYROOM STUDIO · FREE FOR LEARNERS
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
                            {mode === "signup" ? (
                                <>Create <span className="text-gradient-studio">Account</span></>
                            ) : (
                                <>Verify <span className="text-gradient-studio">Email</span></>
                            )}
                        </h1>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                            {mode === "signup" ? "Join StudyRoom to start collaborative studying" : "Enter the 6-character verification code sent to your email"}
                        </p>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        {mode === "signup" && (
                            <>
                                <form onSubmit={handleSignupSubmit} className="w-full space-y-3.5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <label htmlFor="name" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">Name</label>
                                            <Input name="name" id="name" placeholder="Full Name" onChange={handleChange} className="h-10 rounded-xl border-border/60 bg-background/70 focus-visible:ring-primary focus-visible:border-primary transition-all" />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label htmlFor="username" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">Username</label>
                                            <Input name="username" id="username" placeholder="Username" onChange={handleChange} className="h-10 rounded-xl border-border/60 bg-background/70 focus-visible:ring-primary focus-visible:border-primary transition-all" />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="email" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">Email Address</label>
                                        <Input name="email" id="email" type="email" placeholder="you@example.com" onChange={handleChange} className="h-10 rounded-xl border-border/60 bg-background/70 focus-visible:ring-primary focus-visible:border-primary transition-all" />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="password" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">Password</label>
                                        <PasswordStrength
                                            value={credentials.password}
                                            onChange={(value) => {
                                                setCredentials(prev => ({ ...prev, password: value }))
                                            }}
                                            showStrength
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="cpassword" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">Confirm Password</label>
                                        <div className="relative">
                                            <Input
                                                type={showConfirmPassword ? "text" : "password"}
                                                name="cpassword"
                                                id="cpassword"
                                                placeholder="Confirm Password"
                                                onChange={handleChange}
                                                className="h-10 rounded-xl border-border/60 bg-background/70 pr-10 focus-visible:ring-primary focus-visible:border-primary transition-all"
                                            />
                                            <button
                                                id="password-confirm-toggle-btn"
                                                type="button"
                                                onClick={() => setShowConfirmPassword(v => !v)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                                            >
                                                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>

                                    <Button
                                        id="signup-submit-btn"
                                        type="submit"
                                        className="w-full h-11 flex items-center justify-center gap-2 cursor-pointer rounded-full bg-gradient-to-r from-primary to-violet-600 text-white font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/35 active:scale-[0.99] transition-all duration-300"
                                        disabled={loadingAction === "signup"}
                                    >
                                        {loadingAction === "signup"
                                            ? <><Spinner /> Creating account...</>
                                            : <><LogInIcon size={16} /> Sign Up</>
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
                            </>
                        )}

                        {mode === "code" && (
                            <form onSubmit={handleCodeSubmit} className="w-full space-y-4">
                                <div className="space-y-1.5">
                                    <label htmlFor="code" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">Verification Code</label>
                                    <Input
                                        name="code"
                                        id="code"
                                        placeholder="000000"
                                        value={credentials.code}
                                        onChange={handleCodeChange}
                                        maxLength={6}
                                        className="h-12 rounded-xl border-border/60 bg-background/70 focus-visible:ring-primary focus-visible:border-primary text-center tracking-[0.4em] font-mono text-lg font-bold"
                                    />
                                </div>

                                <div className="flex w-full gap-3 pt-2">
                                    <Button
                                        id="resend-code-btn"
                                        type="button"
                                        variant="outline"
                                        className="w-1/2 h-11 flex items-center justify-center gap-2 cursor-pointer rounded-full border-border/60 hover:bg-muted"
                                        onClick={handleResendCodeSubmit}
                                        disabled={loadingAction === "resend"}
                                    >
                                        {loadingAction === "resend"
                                            ? <><Spinner /> Sending...</>
                                            : <><RotateCwIcon size={14} /> Resend</>
                                        }
                                    </Button>

                                    <Button
                                        id="verify-submit-btn"
                                        type="submit"
                                        className="flex-1 h-11 flex items-center justify-center gap-2 cursor-pointer rounded-full bg-gradient-to-r from-primary to-violet-600 text-white font-semibold shadow-md"
                                        disabled={loadingAction === "verify"}
                                    >
                                        {loadingAction === "verify"
                                            ? <><Spinner /> Verifying...</>
                                            : <><LockIcon size={14} /> Verify</>
                                        }
                                    </Button>
                                </div>
                            </form>
                        )}

                        <div className="flex w-full items-center justify-center mt-4 pt-4 border-t border-border/50 text-xs">
                            <Link id="signin-link" to="/auth/signin" className="text-muted-foreground hover:text-primary transition-colors flex gap-1.5 items-center font-medium">
                                <LogInIcon size={14} /> Already have an account? <span className="text-primary font-semibold">Sign In</span>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
