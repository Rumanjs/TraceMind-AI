import { SearchX } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function EmptyState({ title = "No intelligence found", description = "Try changing the filter or running a new analysis." }) {
  return (
    <Card className="grid place-items-center p-10 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-xl border border-border/80 bg-surface/45 text-muted-foreground">
        <SearchX className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
    </Card>
  );
}

