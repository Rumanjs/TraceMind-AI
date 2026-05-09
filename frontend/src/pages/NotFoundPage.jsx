import { Link } from "react-router-dom";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import CyberBackground from "@/components/CyberBackground";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFoundPage() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-4 text-foreground">
      <CyberBackground fixed intensity="soft" />
      <Card className="relative z-10 max-w-lg p-8 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-xl border border-danger/25 bg-danger/10 text-danger">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <p className="mt-6 font-display text-6xl font-bold">404</p>
        <h1 className="mt-3 font-display text-2xl font-semibold">Signal not found</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The requested route is outside the current intelligence workspace.
        </p>
        <Button asChild className="mt-6">
          <Link to="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            Return to dashboard
          </Link>
        </Button>
      </Card>
    </main>
  );
}

