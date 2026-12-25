import { cn } from "@/lib/utils";

export function Brand({ dark = false, compact = false, className }: { dark?: boolean; compact?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sand-400 font-display text-xl font-black text-forest-950 shadow-sm">
        <span className="relative z-10">T</span>
        <span className="absolute -bottom-3 -right-2 h-7 w-7 rounded-full bg-forest-800/20" />
      </div>
      {!compact ? (
        <div className="leading-none">
          <div className={cn("font-display text-lg font-extrabold tracking-tight", dark ? "text-white" : "text-forest-950")}>teranga<span className="text-sand-400">.</span></div>
          <div className={cn("mt-1 text-[9px] font-bold uppercase tracking-[0.22em]", dark ? "text-white/45" : "text-slate-400")}>ERP · Dakar</div>
        </div>
      ) : null}
    </div>
  );
}
