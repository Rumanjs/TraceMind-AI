import { motion } from "framer-motion";
import { cn } from "@/utils/cn";

const particles = Array.from({ length: 20 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  top: `${(index * 53) % 100}%`,
  delay: (index % 6) * 0.35,
  size: 2 + (index % 4),
}));

export default function CyberBackground({ className, fixed = false, intensity = "normal" }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        fixed ? "fixed inset-0" : "absolute inset-0",
        "pointer-events-none overflow-hidden",
        className,
      )}
    >
      <div
        className={cn(
          "absolute inset-0 cyber-grid animate-grid-pan opacity-30",
          intensity === "soft" && "opacity-15",
        )}
      />
      <div className="absolute left-[-12%] top-[-20%] h-[460px] w-[460px] rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-[-24%] right-[-10%] h-[520px] w-[520px] rounded-full bg-danger/10 blur-3xl" />
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className="absolute rounded-full bg-primary shadow-glow"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
          }}
          animate={{ opacity: [0.2, 0.75, 0.2], y: [0, -18, 0] }}
          transition={{
            duration: 4.5 + (particle.id % 5),
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

