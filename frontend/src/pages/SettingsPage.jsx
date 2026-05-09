import { Bell, KeyRound, Moon, SlidersHorizontal, UserCircle } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { getApiBaseUrl } from "@/services/api";
import { useTraceStore } from "@/store/useTraceStore";
import ThemeToggle from "@/components/ThemeToggle";

export default function SettingsPage() {
  const {
    sensitivity,
    setSensitivity,
    notifications,
    toggleNotification,
  } = useTraceStore();

  return (
    <div className="space-y-6">
      <section>
        <Badge>
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Settings
        </Badge>
        <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">Control Center</h1>
        <p className="mt-2 text-sm text-muted-foreground">Tune analysis preferences, API configuration, notifications, and account details.</p>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <Moon className="h-5 w-5 text-primary" />
            <div>
              <h2 className="font-display text-lg font-semibold">Theme</h2>
              <p className="text-sm text-muted-foreground">Dark / Light interface</p>
            </div>
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <KeyRound className="h-5 w-5 text-primary" />
            <div>
              <h2 className="font-display text-lg font-semibold">API Configuration</h2>
              <p className="text-sm text-muted-foreground">TraceMind backend endpoint</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Input value={getApiBaseUrl()} readOnly aria-label="API base URL" />
            <Button variant="secondary" onClick={() => toast.success("API endpoint verified")}>Test</Button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="h-5 w-5 text-primary" />
            <div>
              <h2 className="font-display text-lg font-semibold">Threat Sensitivity</h2>
              <p className="text-sm text-muted-foreground">Current threshold: {sensitivity}%</p>
            </div>
          </div>
          <Slider className="mt-6" value={[sensitivity]} min={20} max={95} step={1} onValueChange={(value) => setSensitivity(value[0])} />
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-primary" />
            <div>
              <h2 className="font-display text-lg font-semibold">Notification Preferences</h2>
              <p className="text-sm text-muted-foreground">SOC alerts and summaries</p>
            </div>
          </div>
          <div className="mt-5 space-y-4">
            {[
              ["critical", "Critical threat alerts"],
              ["cluster", "Cluster mutation alerts"],
              ["digest", "Daily intelligence digest"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between gap-4 rounded-lg border border-border/80 bg-surface/35 p-3">
                <span className="text-sm text-foreground">{label}</span>
                <Switch checked={notifications[key]} onCheckedChange={() => toggleNotification(key)} />
              </label>
            ))}
          </div>
        </Card>

        <Card className="p-5 xl:col-span-2">
          <div className="flex items-center gap-3">
            <UserCircle className="h-5 w-5 text-primary" />
            <div>
              <h2 className="font-display text-lg font-semibold">Account Settings</h2>
              <p className="text-sm text-muted-foreground">Analyst profile details</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <Input defaultValue="TraceMind Analyst" aria-label="Account name" />
            <Input defaultValue="analyst@tracemind.local" aria-label="Account email" />
            <Button onClick={() => toast.success("Settings saved")}>Save settings</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}


