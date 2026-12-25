"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BellRing, Check, Database, Download, ExternalLink, LogOut, Save, ShieldCheck, Trash2 } from "lucide-react";
import { useERP } from "@/lib/store";
import { defaultCompanySettings, type CompanySettings } from "@/lib/types";
import { Brand } from "@/components/brand";
import { Badge, Button, Card, Field, Modal, PageHeader, SelectInput, Textarea, TextInput } from "@/components/ui";

const SETTINGS_KEY = "teranga-company-settings-v1";
const PREFS_KEY = "teranga-preferences-v1";

export default function SettingsPage() {
  const { data, mode, user, configured, notify, resetDemo, signOut } = useERP();
  const [settings, setSettings] = useState<CompanySettings>(defaultCompanySettings);
  const [preferences, setPreferences] = useState({ stockAlerts: true, paymentReminders: true, weeklyReport: false });
  const [resetOpen, setResetOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      try {
        const storedSettings = window.localStorage.getItem(SETTINGS_KEY);
        const storedPreferences = window.localStorage.getItem(PREFS_KEY);
        if (storedSettings) setSettings({ ...defaultCompanySettings, ...JSON.parse(storedSettings) });
        if (storedPreferences) setPreferences((current) => ({ ...current, ...JSON.parse(storedPreferences) }));
      } catch {
        // Keep the defaults when local storage is unavailable.
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  const update = (name: keyof CompanySettings, value: string) => setSettings((current) => ({ ...current, [name]: value }));
  const save = () => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(preferences));
      setSaved(true);
      notify("Les paramètres de l’entreprise ont été enregistrés.", "success");
      window.setTimeout(() => setSaved(false), 2500);
    } catch {
      notify("Impossible d’enregistrer localement. Vérifiez les autorisations de votre navigateur.", "error");
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), company: settings, data }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `teranga-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify("Sauvegarde JSON exportée.", "success");
  };

  return (
    <>
      <PageHeader title="Paramètres" description="Personnalisez votre espace de travail et gérez votre connexion aux données." actions={<Button onClick={save}>{saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}{saved ? "Enregistré" : "Enregistrer"}</Button>} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-5 sm:px-6"><h2 className="section-title">Informations de l’entreprise</h2><p className="mt-1 text-xs text-slate-400">Ces informations servent d’identité à votre espace Teranga.</p></div>
            <div className="p-5 sm:p-6">
              <div className="mb-6 flex items-center gap-4 rounded-2xl bg-forest-50 p-4"><Brand /><div><p className="text-sm font-bold text-forest-950">{settings.name}</p><p className="mt-1 text-xs text-forest-600">{settings.city}, {settings.country}</p></div><Badge tone="green" className="ml-auto">Actif</Badge></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nom affiché"><TextInput value={settings.name} onChange={(event) => update("name", event.target.value)} /></Field>
                <Field label="Raison sociale"><TextInput value={settings.legalName} onChange={(event) => update("legalName", event.target.value)} /></Field>
                <Field label="Email professionnel"><TextInput type="email" value={settings.email} onChange={(event) => update("email", event.target.value)} /></Field>
                <Field label="Téléphone"><TextInput type="tel" value={settings.phone} onChange={(event) => update("phone", event.target.value)} /></Field>
                <Field label="Ville"><TextInput value={settings.city} onChange={(event) => update("city", event.target.value)} /></Field>
                <Field label="Pays"><TextInput value={settings.country} onChange={(event) => update("country", event.target.value)} /></Field>
                <Field label="Adresse" className="sm:col-span-2"><Textarea value={settings.address} onChange={(event) => update("address", event.target.value)} /></Field>
                <Field label="Identifiant fiscal"><TextInput value={settings.taxId} onChange={(event) => update("taxId", event.target.value)} /></Field>
                <Field label="Devise"><SelectInput value={settings.currency} onChange={(event) => update("currency", event.target.value)}><option value="XOF">FCFA · XOF</option></SelectInput></Field>
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6"><div className="flex items-start gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest-700"><BellRing className="h-5 w-5" /></span><div><h2 className="section-title">Préférences de notification</h2><p className="mt-1 text-xs text-slate-400">Choisissez les alertes que vous souhaitez recevoir.</p></div></div><div className="mt-6 divide-y divide-slate-100">{([
            { key: "stockAlerts" as const, title: "Alertes de stock faible", description: "Être averti lorsqu’un produit atteint son seuil minimum." },
            { key: "paymentReminders" as const, title: "Rappels de paiement", description: "Suivre les factures en attente et les échéances dépassées." },
            { key: "weeklyReport" as const, title: "Rapport hebdomadaire", description: "Recevoir une synthèse de l’activité chaque lundi." },
          ]).map((item) => <div key={item.key} className="flex items-center gap-4 py-4"><div className="flex-1"><p className="text-sm font-semibold text-slate-700">{item.title}</p><p className="mt-1 text-xs leading-5 text-slate-400">{item.description}</p></div><button type="button" role="switch" aria-checked={preferences[item.key]} onClick={() => setPreferences((current) => ({ ...current, [item.key]: !current[item.key] }))} className={`relative h-6 w-11 shrink-0 rounded-full transition ${preferences[item.key] ? "bg-forest-600" : "bg-slate-200"}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition ${preferences[item.key] ? "left-[22px]" : "left-0.5"}`} /></button></div>)}</div></Card>
        </div>

        <div className="space-y-6">
          <Card className="overflow-hidden"><div className="border-b border-slate-100 px-5 py-5"><div className="flex items-center gap-2"><Database className="h-5 w-5 text-forest-600" /><h2 className="section-title">Connexion des données</h2></div><p className="mt-1 text-xs text-slate-400">Supabase · PostgreSQL · authentification</p></div><div className="p-5">
            <div className={`flex items-start gap-3 rounded-xl p-4 ${mode === "cloud" ? "bg-emerald-50" : "bg-amber-50"}`}><span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${mode === "cloud" ? "bg-white text-emerald-600" : "bg-white text-amber-600"}`}>{mode === "cloud" ? <ShieldCheck className="h-4 w-4" /> : <Database className="h-4 w-4" />}</span><div><p className={`text-sm font-bold ${mode === "cloud" ? "text-emerald-900" : "text-amber-900"}`}>{mode === "cloud" ? "Espace cloud connecté" : configured ? "Supabase configuré" : "Mode démonstration"}</p><p className="mt-1 text-xs leading-5 text-slate-500">{mode === "cloud" ? user?.email : configured ? "Connectez-vous pour synchroniser vos données avec Supabase." : "Ajoutez vos clés Supabase dans les variables d’environnement Vercel pour activer le cloud."}</p></div></div>
            {mode === "cloud" ? <Button variant="secondary" className="mt-4 w-full" onClick={() => void signOut()}><LogOut className="h-4 w-4" />Se déconnecter</Button> : <Link href="/login" className="btn-primary mt-4 w-full">Accéder à la connexion <ExternalLink className="h-4 w-4" /></Link>}
            <div className="mt-5 border-t border-slate-100 pt-4 text-[11px] leading-5 text-slate-400"><p className="font-semibold text-slate-500">Variables nécessaires</p><code className="mt-2 block rounded-lg bg-slate-50 p-2 text-[10px] text-slate-500">NEXT_PUBLIC_SUPABASE_URL</code><code className="mt-1 block rounded-lg bg-slate-50 p-2 text-[10px] text-slate-500">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code></div>
          </div></Card>

          <Card className="p-5 sm:p-6"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Download className="h-5 w-5" /></span><div><h2 className="section-title">Sauvegarde</h2><p className="mt-1 text-xs text-slate-400">Exportez une copie de vos données.</p></div></div><Button variant="secondary" className="mt-5 w-full" onClick={exportJson}><Download className="h-4 w-4" />Exporter toutes les données (JSON)</Button><p className="mt-3 text-[11px] leading-5 text-slate-400">Le fichier contient vos fiches, documents et paramètres. Conservez-le dans un emplacement sûr.</p></Card>

          {mode === "demo" ? <Card className="border-red-100 p-5 sm:p-6"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600"><Trash2 className="h-5 w-5" /></span><div><h2 className="section-title">Zone de démonstration</h2><p className="mt-1 text-xs text-slate-400">Restaurez les données initiales.</p></div></div><Button variant="danger" className="mt-5 w-full" onClick={() => setResetOpen(true)}><Trash2 className="h-4 w-4" />Réinitialiser la démo</Button></Card> : null}
        </div>
      </div>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Réinitialiser la démonstration" description="Cette action remplace vos modifications locales." size="sm"><p className="text-sm leading-6 text-slate-600">Toutes les modifications apportées en mode démonstration seront perdues. Vos données Supabase, si vous en avez, ne seront pas affectées.</p><div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={() => setResetOpen(false)}>Annuler</Button><Button variant="danger" onClick={() => { resetDemo(); setResetOpen(false); }}><Trash2 className="h-4 w-4" />Réinitialiser</Button></div></Modal>
    </>
  );
}
