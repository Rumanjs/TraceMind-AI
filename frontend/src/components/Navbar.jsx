import { Bell, Menu, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import ThemeToggle from "@/components/ThemeToggle";
import { getApiBaseUrl } from "@/services/api";
import { useTraceStore } from "@/store/useTraceStore";
import { cn } from "@/utils/cn";

export default function Navbar({ onMenuClick, apiStatus = "checking" }) {
  const { user, logout } = useTraceStore();

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/70 px-4 py-3 backdrop-blur-2xl lg:px-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick} aria-label="Open navigation">
          <Menu className="h-5 w-5" />
        </Button>

        <div className="relative hidden flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="max-w-xl pl-9" placeholder="Search threats, clusters, domains..." aria-label="Search threats" />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Badge
            variant={apiStatus === "online" ? "success" : apiStatus === "offline" ? "danger" : "muted"}
            className="hidden sm:inline-flex"
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                apiStatus === "online" ? "bg-success" : "bg-danger",
              )}
            />
            API {apiStatus}
          </Badge>
          <ThemeToggle />
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3 rounded-lg border border-border/80 bg-surface/45 px-2.5 py-2">
            <div className="grid h-7 w-7 place-items-center rounded-md bg-primary/10 text-primary">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="hidden leading-none sm:block">
              <span className="block text-xs font-semibold text-foreground">{user?.name || "Analyst"}</span>
              <span className="block pt-1 text-[11px] text-muted-foreground">{getApiBaseUrl()}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={logout}>Logout</Button>
          </div>
        </div>
      </div>
    </header>
  );
}
