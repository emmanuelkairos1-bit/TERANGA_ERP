"use client";

import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, Search, X } from "lucide-react";
import { cn, initials } from "@/lib/utils";
import { useERP } from "@/lib/store";

export function Button({ className, variant = "primary", loading, children, disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
}) {
  const variants = { primary: "btn-primary", secondary: "btn-secondary", ghost: "btn-ghost", danger: "btn-danger" };
  return (
    <button className={cn(variants[variant], className)} disabled={disabled || loading} {...props}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("card", className)}>{children}</div>;
}

export function Badge({ children, tone = "slate", className }: { children: ReactNode; tone?: "green" | "amber" | "red" | "blue" | "slate" | "purple"; className?: string }) {
  const tones = {
    green: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    amber: "bg-amber-50 text-amber-700 ring-amber-600/10",
    red: "bg-red-50 text-red-700 ring-red-600/10",
    blue: "bg-blue-50 text-blue-700 ring-blue-600/10",
    slate: "bg-slate-100 text-slate-600 ring-slate-500/10",
    purple: "bg-violet-50 text-violet-700 ring-violet-600/10",
  };
  return <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset", tones[tone], className)}>{children}</span>;
}

export function statusTone(status: string) {
  const value = status.toLowerCase();
  if (["payée", "paye", "reçu", "recue", "actif", "active", "terminé"].includes(value)) return "green" as const;
  if (["en retard", "inactif", "échec"].includes(value)) return "red" as const;
  if (["en attente", "à payer", "en cours", "congé", "brouillon"].includes(value)) return "amber" as const;
  if (["payé", "valide"].includes(value)) return "blue" as const;
  return "slate" as const;
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  return <span className={cn("inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-700", className)}>{initials(name)}</span>;
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-forest-950 sm:text-[28px]">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Modal({ open, onClose, title, description, children, size = "md" }: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;
  const widths = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl", xl: "max-w-5xl" };
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 cursor-default bg-forest-950/45 backdrop-blur-[2px] animate-fade-in" onClick={onClose} aria-label="Fermer la fenêtre" />
      <div className={cn("relative z-10 max-h-[92vh] w-full overflow-hidden rounded-t-3xl bg-white shadow-modal animate-slide-up sm:rounded-3xl", widths[size])}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-bold text-forest-950">{title}</h2>
            {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Fermer"><X className="h-5 w-5" /></button>
        </div>
        <div className="max-h-[calc(92vh-85px)] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return <div className={className}><label className="label">{label}</label>{children}{hint ? <p className="mt-1 text-[11px] text-slate-400">{hint}</p> : null}</div>;
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("input", props.className)} />;
}

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn("input appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2364748b%22 stroke-width=%222%22%3E%3Cpath d=%22m6 9 6 6 6-6%22/%3E%3C/svg%3E')] bg-[position:right_12px_center] bg-no-repeat pr-9", props.className)} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn("input min-h-24 resize-y", props.className)} />;
}

export function SearchInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input {...props} className="input pl-10" />
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest-600">{icon}</div>
      <h3 className="font-display text-base font-bold text-forest-950">{title}</h3>
      <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ToastStack() {
  const { notices, dismissNotice } = useERP();
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
      {notices.map((notice) => {
        const Icon = notice.type === "success" ? CheckCircle2 : notice.type === "error" ? AlertCircle : Info;
        return (
          <div key={notice.id} className={cn("pointer-events-auto flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-modal animate-toast-in", notice.type === "error" ? "border-red-100" : notice.type === "success" ? "border-emerald-100" : "border-blue-100")}>
            <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", notice.type === "error" ? "text-red-500" : notice.type === "success" ? "text-emerald-500" : "text-blue-500")} />
            <p className="flex-1 text-sm font-medium leading-5 text-slate-700">{notice.message}</p>
            <button onClick={() => dismissNotice(notice.id)} className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Fermer la notification"><X className="h-4 w-4" /></button>
          </div>
        );
      })}
    </div>
  );
}

export function Spinner({ label = "Chargement…" }: { label?: string }) {
  return <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500"><Loader2 className="h-5 w-5 animate-spin text-forest-600" />{label}</div>;
}
