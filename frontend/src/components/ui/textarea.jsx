import * as React from "react";
import { cn } from "@/utils/cn";

const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-32 w-full resize-y rounded-lg border border-border/80 bg-surface/45 px-3 py-3 text-sm leading-6 text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:border-primary/45 focus:ring-2 focus:ring-primary/15",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Textarea };

