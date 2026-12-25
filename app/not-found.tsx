import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Brand } from "@/components/brand";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-sand-50 px-6">
      <div className="w-full max-w-md text-center"><Brand className="justify-center" /><div className="mx-auto mt-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-100 text-forest-700"><Compass className="h-8 w-8" /></div><p className="mt-6 font-display text-6xl font-extrabold text-forest-950">404</p><h1 className="mt-2 font-display text-xl font-bold text-forest-950">Cette page est introuvable</h1><p className="mt-3 text-sm leading-6 text-slate-500">Le lien est peut-être ancien ou la page a été déplacée.</p><Link href="/" className="btn-primary mt-7"><ArrowLeft className="h-4 w-4" />Retour au tableau de bord</Link></div>
    </main>
  );
}
