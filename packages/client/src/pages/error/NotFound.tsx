import { useLocation, useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Compass, Home, RefreshCw, ShieldAlert, Sparkles } from "lucide-react";
import SEO from "@/components/seo.component";
import { cn } from "@/lib/utils";

export interface ErrorPageProps {
  statusCode?: number | string;
  badge?: string;
  title?: string;
  message?: string;
  embedded?: boolean;
  onRetry?: () => void;
}

export default function NotFoundPage({
  statusCode = 404,
  badge,
  title = "Page not found",
  message,
  embedded = false,
  onRetry,
}: ErrorPageProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  };

  const isForbidden = String(statusCode) === "403";
  const badgeText = badge || `ERROR ${statusCode}`;

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center bg-studio-mesh p-6 overflow-hidden",
        embedded ? "min-h-[calc(100vh-10rem)]" : "min-h-screen"
      )}
    >
      <SEO
        title={`${statusCode} - ${title}`}
        description={message || "The page you are looking for could not be found on StudyRoom."}
        keywords="404, error, not found, studyroom"
      />
      <div className="absolute inset-0 bg-dot-matrix opacity-40 pointer-events-none" />

      {!embedded && (
        <Link
          to="/"
          className="relative z-10 mb-6 inline-flex items-center gap-2.5 transition-transform hover:scale-[1.02]"
        >
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary via-violet-500 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-primary/20">
            <Sparkles size={18} />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            Study<span className="text-gradient-studio">Room</span>
          </span>
        </Link>
      )}

      <Card className="relative z-10 w-full max-w-md text-center glass-surface rounded-3xl p-4">
        <CardHeader className="space-y-2.5 pb-3">
          <div className="mx-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-destructive/10 text-destructive text-xs font-mono font-semibold">
            {isForbidden && <ShieldAlert className="h-3.5 w-3.5" />}
            {badgeText}
          </div>
          <h1 className="font-display text-7xl font-bold text-gradient-studio tracking-tight leading-none">
            {statusCode}
          </h1>
          <p className="font-display text-xl font-bold text-foreground">
            {title}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {message ? (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {message}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground leading-relaxed">
              No route matches{" "}
              <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-muted text-foreground break-all">
                {location.pathname}
              </span>
            </p>
          )}

          <div className="flex flex-wrap gap-2.5 justify-center">
            {onRetry && (
              <Button
                type="button"
                onClick={onRetry}
                className="rounded-full bg-gradient-to-r from-primary to-violet-600 text-white cursor-pointer"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            )}

            <Button
              id="not-found-back-btn"
              variant="outline"
              onClick={handleGoBack}
              className="rounded-full cursor-pointer"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>

            <Button
              id="not-found-home-btn"
              asChild
              variant={onRetry ? "secondary" : "default"}
              className={cn(
                "rounded-full",
                !onRetry && "bg-gradient-to-r from-primary to-violet-600 text-white"
              )}
            >
              <Link to="/">
                <Home className="mr-2 h-4 w-4" />
                Home
              </Link>
            </Button>

            <Button variant="secondary" asChild className="rounded-full">
              <Link to="/rooms">
                <Compass className="mr-2 h-4 w-4" />
                Rooms
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
