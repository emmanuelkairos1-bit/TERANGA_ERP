import { Brand } from "@/components/brand";

export default function Loading() {
  return <main className="flex min-h-screen flex-col items-center justify-center bg-sand-50"><Brand /><div className="mt-8 h-1 w-40 overflow-hidden rounded-full bg-forest-100"><div className="h-full w-1/2 animate-pulse rounded-full bg-forest-600" /></div><p className="mt-4 text-xs text-slate-400">Chargement de Teranga ERP…</p></main>;
}
