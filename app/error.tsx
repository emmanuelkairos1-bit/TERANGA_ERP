"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Brand } from "@/components/brand";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-sand-50 px-6">
      <div className="w-full max-w-md text-center"><Brand className="justify-center" /><div className="mx-auto mt-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600"><AlertTriangle className="h-8 w-8" /></div><h1 className="mt-6 font-display text-2xl font-extrabold text-forest-950">Une erreur est survenue</h1><p className="mt-3 text-sm leading-6 text-slate-500">L’application n’a pas pu afficher cette page. Vos données sont conservées ; vous pouvez réessayer.</p><button onClick={reset} className="btn-primary mt-7"><RotateCcw className="h-4 w-4" />Réessayer</button></div>
    </main>
  );
}
