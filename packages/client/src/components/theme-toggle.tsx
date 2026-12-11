import { useTheme } from "next-themes";
import { Sun, Moon, Laptop } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="w-9 h-9 rounded-full opacity-0">
        <Sun size={18} />
      </Button>
    );
  }

  const handleCycleTheme = () => {
    if (theme === "light") {
      setTheme("dark");
    } else if (theme === "dark") {
      setTheme("system");
    } else {
      setTheme("light");
    }
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleCycleTheme}
      className="relative w-9 h-9 rounded-full border-border/60 bg-background/70 hover:bg-muted/80 hover:border-primary/40 text-foreground cursor-pointer transition-all duration-200 shadow-xs"
      title={`Theme: ${theme}. Click to cycle.`}
      aria-label="Toggle theme"
    >
      <div className="relative flex items-center justify-center">
        {theme === "light" && <Sun className="h-4 w-4 text-amber-500" />}
        {theme === "dark" && <Moon className="h-4 w-4 text-primary" />}
        {(theme === "system" || theme === undefined) && (
          <Laptop className="h-4 w-4 text-muted-foreground" />
        )}
      </div>
    </Button>
  );
}
