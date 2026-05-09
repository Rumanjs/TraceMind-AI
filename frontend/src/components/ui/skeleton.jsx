import { cn } from "@/utils/cn";

function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-white/[0.075]", className)}
      {...props}
    />
  );
}

export { Skeleton };

