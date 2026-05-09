import { Link, useNavigate } from "react-router-dom";
import { Github, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import CyberBackground from "@/components/CyberBackground";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTraceStore } from "@/store/useTraceStore";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useTraceStore();

  function submit(event) {
    event.preventDefault();
    login({ email: "analyst@tracemind.local", name: "Analyst" });
    toast.success("Welcome back to TraceMind AI");
    navigate("/dashboard");
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-4 py-10 text-foreground">
      <CyberBackground fixed />
      <Card className="relative z-10 w-full max-w-md p-6">
        <Link to="/" className="mx-auto flex w-max items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold">TraceMind AI</span>
        </Link>
        <div className="mt-8 text-center">
          <h1 className="font-display text-3xl font-bold">Sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">Continue to the threat intelligence workspace.</p>
        </div>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <label className="block">
            <span className="mb-2 block text-sm text-muted-foreground">Email</span>
            <Input type="email" defaultValue="analyst@tracemind.local" required />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-muted-foreground">Password</span>
            <Input type="password" defaultValue="tracemind" required />
          </label>
          <Button className="w-full" size="lg" type="submit">
            <KeyRound className="h-4 w-4" />
            Sign in
          </Button>
        </form>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Button variant="secondary">
            <Github className="h-4 w-4" />
            GitHub
          </Button>
          <Button variant="secondary">
            <Mail className="h-4 w-4" />
            Google
          </Button>
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to TraceMind? <Link className="text-primary" to="/register">Create account</Link>
        </p>
      </Card>
    </main>
  );
}


