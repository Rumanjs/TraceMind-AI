import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  Fingerprint,
  GitBranch,
  Network,
  Radar,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import AnimatedButton from "@/components/AnimatedButton";
import CyberBackground from "@/components/CyberBackground";
import GraphCanvas from "@/components/GraphCanvas";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fadeUp, staggerContainer } from "@/animations/transitions";

const features = [
  { icon: Fingerprint, title: "Behavioral Fingerprints", text: "Trace repeat tactics across URLs, messages, entities, and infrastructure traits." },
  { icon: Network, title: "Graph Intelligence", text: "Reveal shared domains, IPs, clusters, and similarity edges in one interactive map." },
  { icon: GitBranch, title: "Evolution Tracking", text: "Track how attacker behavior mutates as new observations arrive." },
];

const pipeline = ["Normalize", "Extract", "Fingerprint", "Cluster", "Graph", "Recommend"];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <CyberBackground fixed />
      <nav className="fixed left-1/2 top-4 z-30 w-[min(1120px,calc(100%-32px))] -translate-x-1/2 rounded-xl border border-border/80 bg-background/70 px-4 py-3 backdrop-blur-2xl">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
              <BrainCircuit className="h-5 w-5" />
            </span>
            <span className="font-display text-base font-bold">TraceMind AI</span>
          </Link>
          <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features">Features</a>
            <a href="#pipeline">Pipeline</a>
            <a href="#graph">Graph</a>
          </div>
          <Button asChild size="sm" variant="secondary">
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </nav>

      <section className="relative z-10 mx-auto grid min-h-screen w-full max-w-7xl items-center gap-10 px-4 pb-20 pt-28 lg:grid-cols-[minmax(0,1fr)_520px] lg:px-6">
        <motion.div variants={staggerContainer} initial="initial" animate="animate">
          <motion.div variants={fadeUp}>
            <Badge>
              <Sparkles className="h-3.5 w-3.5" />
              AI-powered phishing attack tracing
            </Badge>
          </motion.div>
          <motion.h1
            variants={fadeUp}
            className="mt-6 max-w-4xl font-display text-5xl font-bold leading-[0.95] text-foreground text-balance sm:text-6xl lg:text-7xl"
          >
            TraceMind AI
            <span className="mt-3 block bg-gradient-to-r from-primary via-success to-warning bg-clip-text text-transparent">
              Track Cyber Threat Behavior Intelligently
            </span>
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
            TraceMind turns suspicious URLs and messages into behavioral fingerprints, then links them to clusters,
            infrastructure, and evolution patterns analysts can act on.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
            <AnimatedButton asChild size="lg">
              <Link to="/analyze">
                Analyze Threat
                <ArrowRight className="h-4 w-4" />
              </Link>
            </AnimatedButton>
            <AnimatedButton asChild size="lg" variant="secondary">
              <Link to="/dashboard">View Dashboard</Link>
            </AnimatedButton>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="relative"
        >
          <div className="absolute -inset-4 rounded-[28px] bg-primary/10 blur-3xl" />
          <Card className="relative overflow-hidden p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase text-muted-foreground">Live behavior graph</p>
                <h2 className="font-display text-lg font-semibold">Phishing Cluster TM-41</h2>
              </div>
              <Badge variant="danger">Critical</Badge>
            </div>
            <GraphCanvas className="min-h-[410px] rounded-lg shadow-none" />
          </Card>
        </motion.div>
      </section>

      <section id="features" className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 lg:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <motion.div key={feature.title} whileHover={{ y: -6 }}>
              <Card className="h-full p-6">
                <div className="grid h-11 w-11 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{feature.text}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="pipeline" className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 lg:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="muted">Threat intelligence pipeline</Badge>
            <h2 className="mt-4 font-display text-3xl font-bold">From signal to response in seconds</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            Each submission is normalized, enriched, fingerprinted, clustered, mapped, and converted into analyst-ready action.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-6">
          {pipeline.map((step, index) => (
            <Card key={step} className="relative overflow-hidden p-4">
              <span className="text-xs text-muted-foreground">0{index + 1}</span>
              <strong className="mt-6 block font-display text-lg">{step}</strong>
              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-primary/0 via-primary/60 to-primary/0" />
            </Card>
          ))}
        </div>
      </section>

      <section id="graph" className="relative z-10 mx-auto grid w-full max-w-7xl gap-6 px-4 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:px-6">
        <Card className="p-6">
          <Badge>Visual intelligence</Badge>
          <h2 className="mt-5 font-display text-3xl font-bold">Designed for analysts, CISOs, and hackathon judges.</h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            The interface stays quiet until something matters: risky clusters glow, drift is visualized, and reports are ready
            for enterprise handoff.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <Stat icon={Radar} value="98%" label="Signal clarity" />
            <Stat icon={ShieldCheck} value="24/7" label="SOC-ready UX" />
            <Stat icon={Network} value="1 graph" label="Unified view" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {["Total Threats", "Active Clusters", "Mean Confidence"].map((label, index) => (
              <div key={label} className="rounded-xl border border-border/80 bg-surface/40 p-4">
                <span className="text-xs text-muted-foreground">{label}</span>
                <strong className="mt-3 block font-display text-3xl">
                  {index === 0 ? "1.2K" : index === 1 ? "42" : "91%"}
                </strong>
              </div>
            ))}
          </div>
          <div className="mt-5 h-52 overflow-hidden rounded-xl border border-border/80 bg-background/70 cyber-grid" />
        </Card>
      </section>

      <footer className="relative z-10 border-t border-border/80 px-4 py-10 text-center text-sm text-muted-foreground">
        TraceMind AI - Behavioral cybersecurity intelligence for modern teams
      </footer>
    </main>
  );
}

function Stat({ icon: Icon, value, label }) {
  return (
    <div className="rounded-xl border border-border/80 bg-surface/40 p-4">
      <Icon className="h-5 w-5 text-primary" />
      <strong className="mt-4 block font-display text-2xl text-foreground">{value}</strong>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}


