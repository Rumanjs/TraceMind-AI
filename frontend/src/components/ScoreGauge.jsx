import { motion } from "framer-motion";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { clamp, getThreatTone, toScore } from "@/utils/format";
import { cn } from "@/utils/cn";

const toneMap = {
  danger: { stroke: "var(--color-danger)", text: "text-danger", icon: ShieldAlert },
  warning: { stroke: "var(--color-warning)", text: "text-warning", icon: ShieldAlert },
  success: { stroke: "var(--color-success)", text: "text-success", icon: ShieldCheck },
};

export default function ScoreGauge({ value = 0, label = "safe", size = "md" }) {
  const score = clamp(value);
  const tone = toneMap[getThreatTone(label, score)];
  const Icon = tone.icon;
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - score * circumference;
  const dimensions = size === "lg" ? "h-48 w-48" : "h-36 w-36";

  return (
    <div className={cn("relative grid place-items-center", dimensions)} aria-label={`Threat score ${toScore(score)}`}>
      <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} stroke="var(--color-score-ring)" strokeWidth="10" fill="none" />
        <motion.circle
          cx="60"
          cy="60"
          r={radius}
          stroke={tone.stroke}
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 10px ${tone.stroke}55)` }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <Icon className={cn("mx-auto mb-1 h-5 w-5", tone.text)} />
          <strong className="font-display text-3xl font-bold text-foreground">{toScore(score)}</strong>
          <span className="block text-xs font-semibold uppercase text-muted-foreground">Threat score</span>
        </div>
      </div>
    </div>
  );
}

