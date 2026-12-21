import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
}

export function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <div className="bg-background border border-border/50 p-6 rounded-sm space-y-4">
      <div className="flex justify-between items-start">
        <div className="w-10 h-10 rounded-sm bg-primary/10 flex items-center justify-center text-primary">
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-spaced-bold text-muted-foreground">{label}</p>
        <h3 className="text-3xl font-heading tracking-tight">{value}</h3>
      </div>
    </div>
  );
}
