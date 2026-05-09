import { Link, useNavigate } from "react-router-dom";
import { Github, Mail, ShieldPlus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import CyberBackground from "@/components/CyberBackground";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    toast.success("TraceMind workspace created");
    navigate("/dashboard");
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-4 py-10 text-foreground">
      <CyberBackground fixed />
      <Card className="relative z-10 w-full max-w-md p-6">
        <Link to="/" className="mx-auto flex w-max items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold">TraceMind AI</span>
        </Link>
        <div className="mt-8 text-center">
          <h1 className="font-display text-3xl font-bold">Create account</h1>
          <p className="mt-2 text-sm text-muted-foreground">Set up an analyst workspace for cyber behavior intelligence.</p>
        </div>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <label className="block">
            <span className="mb-2 block text-sm text-muted-foreground">Name</span>
            <Input defaultValue="TraceMind Analyst" required />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-muted-foreground">Email</span>
            <Input type="email" placeholder="you@company.com" required />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-muted-foreground">Password</span>
            <Input type="password" placeholder="Minimum 8 characters" required />
          </label>
          <Button className="w-full" size="lg" type="submit">
            <ShieldPlus className="h-4 w-4" />
            Register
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
          Already have access? <Link className="text-primary" to="/login">Sign in</Link>
        </p>
      </Card>
    </main>
  );
}


