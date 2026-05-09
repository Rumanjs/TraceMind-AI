import { NavLink } from "react-router-dom";
import {
  BarChart3,
  FileText,
  GitBranch,
  LayoutDashboard,
  Network,
  Radar,
  SearchCode,
  Settings,
  Shield,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Analyze", href: "/analyze", icon: SearchCode },
  { label: "Clusters", href: "/clusters", icon: Radar },
  { label: "Graph Intelligence", href: "/graph", icon: Network },
  { label: "Timeline", href: "/timeline", icon: GitBranch },
  { label: "Reports", href: "/reports", icon: FileText },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-overlay backdrop-blur-sm transition md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border/80 bg-background/92 p-4 shadow-panel backdrop-blur-2xl transition-transform md:sticky md:top-0 md:z-auto md:h-screen md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-3" onClick={onClose}>
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary shadow-glow">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <span className="block font-display text-lg font-bold text-foreground">TraceMind AI</span>
              <span className="block text-xs text-muted-foreground">Threat behavior OS</span>
            </div>
          </NavLink>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={onClose} aria-label="Close navigation">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="mt-8 grid gap-1" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "group flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition hover:bg-surface/60 hover:text-foreground",
                  isActive && "bg-primary/10 text-primary",
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-xl border border-border/80 bg-surface/40 p-4">
          <div className="flex items-center gap-2 text-primary">
            <BarChart3 className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase">SOC mode</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Real-time clustering, graph intelligence, and report generation are ready.
          </p>
        </div>
      </aside>
    </>
  );
}

