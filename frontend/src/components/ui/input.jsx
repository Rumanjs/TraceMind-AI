import * as React from "react";
import { cn } from "@/utils/cn";

const Input = React.forwardRef(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-10 w-full rounded-lg border border-border/80 bg-surface/45 px-3 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:border-primary/45 focus:ring-2 focus:ring-primary/15",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

export { Input };

