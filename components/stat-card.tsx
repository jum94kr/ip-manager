import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "blue" | "orange" | "emerald";
};

const accentClassMap = {
  blue: "from-blue-600/15 to-cyan-500/10",
  orange: "from-orange-500/15 to-amber-400/10",
  emerald: "from-emerald-500/15 to-teal-400/10"
};

export function StatCard({
  label,
  value,
  hint,
  accent = "blue"
}: StatCardProps) {
  return (
    <Card className="overflow-hidden border-white/80">
      <CardContent className="relative p-6">
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-br opacity-90",
            accentClassMap[accent]
          )}
        />
        <div className="relative space-y-2">
          <p className="text-sm text-slate-600">{label}</p>
          <p className="font-display text-4xl font-semibold text-slate-950">
            {value}
          </p>
          {hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
        </div>
      </CardContent>
    </Card>
  );
}
