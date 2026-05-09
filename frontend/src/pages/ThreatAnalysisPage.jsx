import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BrainCircuit, FileText, Link2, Loader2, ScanSearch, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import AnimatedButton from "@/components/AnimatedButton";
import LoadingScreen from "@/components/LoadingScreen";
import ScoreGauge from "@/components/ScoreGauge";
import GraphCanvas from "@/components/GraphCanvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTraceStore } from "@/store/useTraceStore";
import { sampleThreats } from "@/utils/mockData";
import { getThreatTone, readableLabel, toPercent, toScore } from "@/utils/format";

export default function ThreatAnalysisPage() {
  const [input, setInput] = useState(sampleThreats.phishing);
  const [inputType, setInputType] = useState("auto");
  const { analyze, currentResult, isAnalyzing, error } = useTraceStore();

  async function handleAnalyze() {
    const value = input.trim();
    if (!value) {
      toast.error("Enter a URL or message first");
      return;
    }
    try {
      const result = await analyze({
        content: value,
        input_type: inputType,
        submitted_via: "manual",
      });
      toast.success(`Analysis complete: ${readableLabel(result.label)}`);
    } catch (analysisError) {
      toast.error(analysisError.message);
    }
  }

  const featureEntries = useMemo(() => {
    const features = currentResult?.features || {};
    return Object.entries(features).filter(([, value]) => ["string", "number", "boolean"].includes(typeof value));
  }, [currentResult]);

  return (
    <div className="space-y-6">
      <section className="mx-auto max-w-4xl text-center">
        <Badge>
          <ScanSearch className="h-3.5 w-3.5" />
          Threat analysis
        </Badge>
        <h1 className="mt-4 font-display text-3xl font-bold md:text-5xl">Analyze suspicious URLs and messages</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Submit a URL, email fragment, or suspicious message to generate a score, cluster assignment, fingerprint, and response recommendation.
        </p>
      </section>

      <Card className="mx-auto max-w-4xl overflow-hidden">
        <div className="border-b border-border/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs value={inputType} onValueChange={setInputType}>
              <TabsList>
                <TabsTrigger value="auto">Auto</TabsTrigger>
                <TabsTrigger value="url">URL</TabsTrigger>
                <TabsTrigger value="email">Email</TabsTrigger>
                <TabsTrigger value="message">Message</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={() => setInput(sampleThreats.phishing)}>Phishing sample</Button>
              <Button variant="ghost" size="sm" onClick={() => setInput(sampleThreats.safe)}>Safe sample</Button>
              <Button variant="ghost" size="sm" onClick={() => setInput(sampleThreats.message)}>Message sample</Button>
            </div>
          </div>
        </div>
        <div className="p-5">
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Paste suspicious URL, email body, or message..."
            className="min-h-44 text-base"
            aria-label="Threat input"
          />
          {error ? (
            <div className="mt-4 flex gap-2 rounded-lg border border-danger/25 bg-danger/10 p-3 text-sm text-danger">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              {error}
            </div>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">AI pipeline: input normalization, feature extraction, fingerprinting, clustering.</p>
            <AnimatedButton onClick={handleAnalyze} size="lg" disabled={isAnalyzing}>
              {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <BrainCircuit className="h-4 w-4" />}
              Analyze
            </AnimatedButton>
          </div>
        </div>
      </Card>

      {isAnalyzing ? <LoadingScreen compact label="AI scanning indicators" /> : null}

      {currentResult ? (
        <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
          <Card className="p-6">
            <ScoreGauge value={currentResult.threat_score} label={currentResult.label} size="lg" />
            <div className="mt-5 flex flex-wrap gap-2">
              <Badge variant={getThreatTone(currentResult.label, currentResult.threat_score)}>{readableLabel(currentResult.label)}</Badge>
              <Badge variant="muted">{currentResult.cluster_id}</Badge>
              <Badge variant="default">{currentResult.trace_mind_id || "TraceMind linked"}</Badge>
            </div>
            <div className="mt-5 grid gap-4">
              <Metric label="Confidence" value={toPercent(currentResult.confidence_score)} />
              <Metric label="Risk category" value={currentResult.risk_category || readableLabel(currentResult.severity)} />
              <Metric label="Recommended action" value={currentResult.recommended_action || currentResult.action?.action} />
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="p-5">
              <h2 className="font-display text-lg font-semibold">Explanation Panel</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{currentResult.explanation}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <Signal icon={Link2} label="Input type" value={readableLabel(currentResult.normalized_input?.input_type || inputType)} />
                <Signal icon={FileText} label="Fingerprint" value={currentResult.fingerprint_id || "generated"} />
                <Signal icon={ShieldAlert} label="Severity" value={readableLabel(currentResult.severity)} />
              </div>
            </Card>

            <Card className="p-5">
              <Accordion type="multiple" defaultValue={["features", "fingerprint"]}>
                <AccordionItem value="features">
                  <AccordionTrigger>Extracted Features</AccordionTrigger>
                  <AccordionContent>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {featureEntries.map(([key, value]) => (
                        <div key={key} className="rounded-lg border border-border/80 bg-surface/35 p-3">
                          <span className="text-xs text-muted-foreground">{readableLabel(key)}</span>
                          <strong className="mt-1 block break-words text-sm text-foreground">{String(value)}</strong>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="fingerprint">
                  <AccordionTrigger>Fingerprint Vector Visualization</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3">
                      {(currentResult.fingerprint || []).map((value, index) => (
                        <div key={`${value}-${index}`} className="grid grid-cols-[90px_minmax(0,1fr)_48px] items-center gap-3">
                          <span className="text-xs text-muted-foreground">Vector {index + 1}</span>
                          <Progress value={toScore(value)} />
                          <span className="text-right text-xs font-semibold text-foreground">{toScore(value)}%</span>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </Card>
          </div>

          <div className="xl:col-span-2">
            <GraphCanvas graph={currentResult.graph} className="min-h-[520px]" />
          </div>
        </motion.section>
      ) : null}
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-lg border border-border/80 bg-surface/40 p-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <strong className="mt-1 block text-sm text-foreground">{value || "Pending"}</strong>
    </div>
  );
}

function Signal({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-border/80 bg-surface/35 p-4">
      <Icon className="h-4 w-4 text-primary" />
      <span className="mt-3 block text-xs text-muted-foreground">{label}</span>
      <strong className="mt-1 block truncate text-sm text-foreground">{value}</strong>
    </div>
  );
}


