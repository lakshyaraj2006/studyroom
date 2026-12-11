import { useState } from "react";
import { Input } from "../../components/ui/input";
import { ArrowLeftIcon, Eye, EyeOff, KeyRound, LockIcon, LogInIcon, MailIcon, RotateCwIcon, Sparkles, UserPlus2Icon } from "lucide-react";
import { Card, CardHeader, CardContent } from "../../components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { Spinner } from "@/components/ui/spinner";
import PasswordStrength from "@/components/password-strength.component";
import { Link, useNavigate } from "react-router-dom";
import SEO from "@/components/seo.component";

export default function ForgotPassword() {
    const { forgotPassword, forgotPasswordReset } = useAuth();
    const [mode, setMode] = useState<"enter-email" | "reset-password">("enter-email");
    const [loadingAction, setLoadingAction] = useState<"enter-email" | "reset-password" | "resend" | null>(null);

    const [resetData, setResetData] = useState({
        email: "",
        code: "",
        password: "",
        confirmPassword: ""
    });

    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setResetData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const sendCode = async (action: "enter-email" | "resend") => {
        if (loadingAction) return;
        setLoadingAction(action);

        try {
            const { success, message } = await forgotPassword(resetData.email);
            if (success) {
                toast.success(message, { duration: 2000 });
                setMode("reset-password");
            } else {
                toast.error(message, { duration: 2000 });
            }
        } catch (error) {
            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message ?? "Something went wrong", { duration: 2000 });
            } else {
                toast.error((error as any).message);
            }
        } finally {
            setLoadingAction(null);
        }
    };

    const handleEmailSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendCode("enter-email");
    };

    const handleResendCode = () => {
        sendCode("resend");
    };

    const handleResetSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loadingAction) return;
        setLoadingAction("reset-password");

        try {
            const { success, message } = await forgotPasswordReset(
                resetData.email,
                resetData.code,
                resetData.password,
                resetData.confirmPassword
            );

            if (success) {
                toast.success(message, { duration: 2000 });
                setTimeout(() => navigate("/auth/signin"), 300);
            } else {
                toast.error(message, { duration: 2000 });
            }
        } catch (error) {
            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message ?? "Something went wrong", { duration: 2000 });
            } else {
                toast.error((error as any).message, { duration: 2000 });
            }
        } finally {
            setLoadingAction(null);
        }
    };

    return (
        <div className="min-h-screen relative flex flex-col items-center justify-center px-4 py-10 bg-studio-mesh overflow-hidden">
            <SEO
                title="Reset Password"
                description="Recover your StudyRoom account password by verifying your email and setting a new secure password."
                keywords="forgot password, reset password, recover account, studyroom"
            />
            <div className="absolute inset-0 bg-dot-matrix opacity-35 pointer-events-none" />

            <Card className="relative z-10 w-full max-w-md glass-surface rounded-3xl p-2 sm:p-4">
                <CardHeader className="space-y-2 pb-4 text-center">
                    <Link to="/" className="mx-auto inline-flex items-center gap-2 mb-1">
                        <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-cyan-500 text-white flex items-center justify-center">
                            <Sparkles size={16} />
                        </div>
                        <span className="font-display text-lg font-bold">StudyRoom</span>
                    </Link>

                    <div className="mx-auto w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                        <KeyRound size={20} />
                    </div>

                    <h1 className="font-display text-2xl font-bold text-foreground">
                        {mode === "enter-email" ? "Forgot Password?" : "Reset Password"}
                    </h1>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                        {mode === "enter-email"
                            ? "Enter your account email and we'll send a recovery code."
                            : "Enter the verification code and choose a strong new password."}
                    </p>
                </CardHeader>

                <CardContent className="space-y-4">
                    {mode === "enter-email" && (
                        <form onSubmit={handleEmailSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label htmlFor="email" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                                    Email Address
                                </label>
                                <Input
                                    type="email"
                                    id="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={resetData.email}
                                    onChange={handleChange}
                                    className="h-11 rounded-xl border-border/60 bg-background/70"
                                />
                            </div>

                            <Button
                                id="send-code-btn"
                                type="submit"
                                className="w-full h-11 rounded-full bg-gradient-to-r from-primary to-violet-600 text-white font-semibold shadow-lg shadow-primary/20 cursor-pointer"
                                disabled={loadingAction === "enter-email"}
                            >
                                {loadingAction === "enter-email"
                                    ? <><Spinner /> Sending...</>
                                    : <><MailIcon size={16} className="mr-2" /> Send Recovery Code</>
                                }
                            </Button>

                            {(resetData.email || loadingAction === "enter-email") && (
                                <p id="already-have-code-btn" className="text-xs text-center text-primary hover:underline mt-1 cursor-pointer font-medium" onClick={() => setMode("reset-password")}>
                                    Already have a code?
                                </p>
                            )}
                        </form>
                    )}

                    {mode === "reset-password" && (
                        <form onSubmit={handleResetSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label htmlFor="code" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                                    Verification Code
                                </label>
                                <Input
                                    type="text"
                                    id="code"
                                    name="code"
                                    placeholder="Enter code"
                                    value={resetData.code}
                                    onChange={handleChange}
                                    className="h-11 rounded-xl border-border/60 bg-background/70 font-mono tracking-widest text-center"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="password" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                                    New Password
                                </label>
                                <PasswordStrength
                                    value={resetData.password}
                                    onChange={(value) => setResetData(prev => ({ ...prev, password: value }))}
                                    showStrength
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="confirmPassword" className="block text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                                    Confirm Password
                                </label>
                                <div className="relative">
                                    <Input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        id="confirmPassword"
                                        placeholder="Confirm new password"
                                        value={resetData.confirmPassword}
                                        onChange={handleChange}
                                        className="h-10 rounded-xl border-border/60 bg-background/70 pr-10"
                                    />
                                    <button
                                        id="password-confirm-toggle-btn"
                                        type="button"
                                        onClick={() => setShowConfirmPassword(v => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                                    >
                                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <div className="flex w-full items-center gap-2.5 pt-1">
                                <Button
                                    id="resend-code-btn"
                                    type="button"
                                    variant="outline"
                                    className="w-1/2 h-10 flex items-center gap-2 cursor-pointer rounded-full"
                                    onClick={handleResendCode}
                                    disabled={loadingAction === "resend"}
                                >
                                    {loadingAction === "resend"
                                        ? <><Spinner /> Sending...</>
                                        : <><RotateCwIcon size={14} /> Resend</>
                                    }
                                </Button>
                                <Button
                                    id="reset-password-submit-btn"
                                    type="submit"
                                    className="flex-1 h-10 rounded-full bg-gradient-to-r from-primary to-violet-600 text-white font-semibold cursor-pointer"
                                    disabled={loadingAction === "reset-password"}
                                >
                                    {loadingAction === "reset-password"
                                        ? <><Spinner /> Saving...</>
                                        : <><LockIcon size={14} className="mr-1.5" /> Reset</>
                                    }
                                </Button>
                            </div>

                            <Button
                                id="back-to-email-btn"
                                type="button"
                                variant="ghost"
                                className="w-full cursor-pointer rounded-full text-xs text-muted-foreground"
                                onClick={() => setMode("enter-email")}
                                disabled={loadingAction === "reset-password"}
                            >
                                <ArrowLeftIcon size={14} className="mr-1.5" /> Back to email
                            </Button>
                        </form>
                    )}

                    <div className="flex gap-8 w-full items-center justify-center mt-4 pt-4 border-t border-border/50 text-xs">
                        <Link id="signin-link" to="/auth/signin" className="text-muted-foreground hover:text-primary flex gap-1.5 items-center font-medium">
                            <LogInIcon size={14} /> Sign In
                        </Link>
                        <Link id="signup-link" to="/auth/signup" className="text-primary hover:underline flex gap-1.5 items-center font-semibold">
                            <UserPlus2Icon size={14} /> Create Account
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
