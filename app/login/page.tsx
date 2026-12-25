"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, BarChart3, Check, Database, Eye, EyeOff, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { useERP } from "@/lib/store";
import { Brand } from "@/components/brand";
import { Button, Card, Field, TextInput } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const { configured, mode, user, loading, signIn, signUp } = useERP();
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && mode === "cloud" && user) router.replace("/");
  }, [loading, mode, user, router]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!email.includes("@")) {
      setError("Saisissez une adresse email valide.");
      return;
    }
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (tab === "signup" && !name.trim()) {
      setError("Indiquez votre nom complet.");
      return;
    }
    setSubmitting(true);
    try {
      if (tab === "signin") {
        await signIn(email, password);
        router.push("/");
      } else {
        const result = await signUp(name, email, password);
        if (result === "confirmation") {
          setMessage("Compte créé ! Consultez votre boîte mail pour confirmer votre adresse avant de vous connecter.");
          setTab("signin");
        } else {
          router.push("/");
        }
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "La connexion a échoué. Vérifiez vos informations.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-forest-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-forest-700/30 blur-3xl" /><div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-sand-500/10 blur-3xl" />
        <div className="relative"><Link href="/"><Brand dark /></Link></div>
        <div className="relative max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-sand-300"><Sparkles className="h-3.5 w-3.5" />Votre entreprise, en meilleure posture</div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.15] tracking-tight xl:text-5xl">La Teranga de votre entreprise, <span className="text-sand-400">bien organisée.</span></h1>
          <p className="mt-5 max-w-md text-base leading-7 text-white/55">Ventes, achats, stock, équipe et finances : pilotez tout depuis un espace simple, rapide et sécurisé.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">{[
            { icon: BarChart3, text: "Des indicateurs en temps réel" },
            { icon: ShieldCheck, text: "Vos données sont isolées" },
            { icon: Database, text: "Synchronisation Supabase" },
            { icon: Check, text: "Prêt à utiliser en démonstration" },
          ].map((item) => <div key={item.text} className="flex items-center gap-3 text-sm text-white/70"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-sand-300"><item.icon className="h-4 w-4" /></span>{item.text}</div>)}</div>
        </div>
        <p className="relative text-xs text-white/30">Teranga ERP · Dakar, Sénégal · © 2026</p>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden"><Link href="/"><Brand /></Link><Link href="/" className="text-xs font-semibold text-forest-700">Retour à l’accueil</Link></div>
          <Link href="/" className="mb-8 hidden items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-forest-700 lg:inline-flex"><ArrowLeft className="h-4 w-4" />Retour au tableau de bord</Link>
          <div className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-forest-600">Espace sécurisé</p><h2 className="font-display text-3xl font-extrabold tracking-tight text-forest-950">{tab === "signin" ? "Heureux de vous revoir" : "Créez votre espace"}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{tab === "signin" ? "Connectez-vous pour retrouver vos données et votre activité." : "Créez un compte pour commencer à organiser votre entreprise."}</p></div>

          {!configured ? <Card className="p-6"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><Database className="h-5 w-5" /></div><h3 className="mt-5 font-display text-lg font-bold text-forest-950">Le mode démonstration est actif</h3><p className="mt-2 text-sm leading-6 text-slate-500">La connexion Supabase sera disponible après l’ajout des variables d’environnement dans Vercel. Vous pouvez déjà explorer toutes les fonctionnalités avec les données de démonstration.</p><Button className="mt-6 w-full" onClick={() => router.push("/")}>Explorer la démonstration</Button><Link href="/" className="mt-4 block text-center text-xs font-semibold text-forest-700 hover:underline">Retour au tableau de bord</Link></Card> : <>
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1"><button onClick={() => { setTab("signin"); setError(""); setMessage(""); }} className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${tab === "signin" ? "bg-white text-forest-900 shadow-sm" : "text-slate-500"}`}>Connexion</button><button onClick={() => { setTab("signup"); setError(""); setMessage(""); }} className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${tab === "signup" ? "bg-white text-forest-900 shadow-sm" : "text-slate-500"}`}>Créer un compte</button></div>
            <form onSubmit={submit} className="space-y-4">
              {tab === "signup" ? <Field label="Nom complet"><TextInput value={name} onChange={(event) => setName(event.target.value)} placeholder="Prénom et nom" autoComplete="name" required /></Field> : null}
              <Field label="Adresse email"><TextInput type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="vous@entreprise.sn" autoComplete="email" required /></Field>
              <Field label="Mot de passe"><div className="relative"><TextInput type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="6 caractères minimum" autoComplete={tab === "signin" ? "current-password" : "new-password"} required className="pr-11" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></Field>
              {error ? <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-xs leading-5 text-red-700">{error}</div> : null}
              {message ? <div role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-700">{message}</div> : null}
              <Button type="submit" className="w-full" loading={submitting}><LockKeyhole className="h-4 w-4" />{tab === "signin" ? "Se connecter" : "Créer mon compte"}</Button>
            </form>
            <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-slate-200" /><span className="text-[11px] text-slate-400">ou</span><span className="h-px flex-1 bg-slate-200" /></div>
            <Button variant="secondary" className="w-full" onClick={() => router.push("/")}>Continuer en démonstration</Button>
          </>}
          <p className="mt-8 text-center text-[11px] leading-5 text-slate-400">En continuant, vous acceptez d’utiliser Teranga ERP dans le respect de la confidentialité de vos données.</p>
        </div>
      </section>
    </main>
  );
}
