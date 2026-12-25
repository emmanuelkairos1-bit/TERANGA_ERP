"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  BarChart3,
  Bell,
  ChevronDown,
  CircleHelp,
  Cloud,
  Database,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ReceiptText,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Truck,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useERP } from "@/lib/store";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { Avatar, Badge, Modal, SearchInput, Spinner } from "@/components/ui";
import { Brand } from "@/components/brand";

const navigation: Array<{ label: string; items: Array<{ href: string; label: string; icon: LucideIcon }> }> = [
  { label: "Pilotage", items: [{ href: "/", label: "Tableau de bord", icon: LayoutDashboard }] },
  {
    label: "Gestion",
    items: [
      { href: "/ventes", label: "Ventes & factures", icon: ShoppingCart },
      { href: "/achats", label: "Achats", icon: ShoppingBag },
      { href: "/clients", label: "Clients", icon: Users },
      { href: "/fournisseurs", label: "Fournisseurs", icon: Truck },
      { href: "/produits", label: "Produits & stock", icon: Package },
      { href: "/employes", label: "Employés", icon: UserRound },
    ],
  },
  {
    label: "Finances",
    items: [
      { href: "/depenses", label: "Dépenses", icon: ReceiptText },
      { href: "/rapports", label: "Rapports", icon: BarChart3 },
    ],
  },
];

const pageTitles: Record<string, string> = {
  "/": "Tableau de bord",
  "/ventes": "Ventes & factures",
  "/achats": "Achats",
  "/clients": "Clients",
  "/fournisseurs": "Fournisseurs",
  "/produits": "Produits & stock",
  "/employes": "Employés",
  "/depenses": "Dépenses",
  "/rapports": "Rapports & analyses",
  "/parametres": "Paramètres",
};

function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sand-50">
      <Brand />
      <div className="mt-8"><Spinner label="Ouverture de votre espace…" /></div>
    </div>
  );
}

function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data } = useERP();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("fr");
    if (!term) return [];
    const matches = (value: string) => value.toLocaleLowerCase("fr").includes(term);
    const items: Array<{ id: string; title: string; meta: string; href: string; icon: LucideIcon }> = [
      ...data.clients.filter((item) => matches(`${item.name} ${item.company} ${item.email}`)).map((item) => ({ id: `c-${item.id}`, title: item.name, meta: item.company || item.email, href: `/clients?search=${encodeURIComponent(item.name)}`, icon: Users })),
      ...data.invoices.filter((item) => matches(`${item.number} ${item.clientName}`)).map((item) => ({ id: `i-${item.id}`, title: item.number, meta: `${item.clientName} · ${formatCurrency(item.total)}`, href: `/ventes?search=${encodeURIComponent(item.number)}`, icon: ReceiptText })),
      ...data.products.filter((item) => matches(`${item.name} ${item.sku} ${item.category}`)).map((item) => ({ id: `p-${item.id}`, title: item.name, meta: `${item.sku} · ${item.quantity} en stock`, href: `/produits?search=${encodeURIComponent(item.name)}`, icon: Package })),
      ...data.employees.filter((item) => matches(`${item.name} ${item.role} ${item.department}`)).map((item) => ({ id: `e-${item.id}`, title: item.name, meta: `${item.role} · ${item.department}`, href: `/employes?search=${encodeURIComponent(item.name)}`, icon: UserRound })),
    ];
    return items.slice(0, 8);
  }, [data, query]);

  const close = () => {
    setQuery("");
    onClose();
  };

  const go = (href: string) => {
    close();
    router.push(href);
  };

  return (
    <Modal open={open} onClose={close} title="Recherche globale" description="Retrouvez rapidement une fiche, une facture ou un produit." size="lg">
      <SearchInput autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nom, référence, email…" className="mb-4" />
      {query.trim() && results.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500">Aucun résultat pour « {query} ».</div>
      ) : null}
      {!query.trim() ? <div className="py-10 text-center text-sm text-slate-400">Commencez à saisir pour lancer la recherche.</div> : null}
      <div className="space-y-1">
        {results.map((result) => {
          const Icon = result.icon;
          return (
            <button key={result.id} onClick={() => go(result.href)} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-forest-50">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Icon className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-800">{result.title}</span><span className="mt-0.5 block truncate text-xs text-slate-400">{result.meta}</span></span>
              <span className="text-xs text-forest-600">Ouvrir →</span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { mode, user, signOut } = useERP();
  const displayName = user?.user_metadata?.full_name || "Emmanuel Kairos";
  return (
    <>
      {mobileOpen ? <button className="fixed inset-0 z-40 bg-forest-950/40 backdrop-blur-sm lg:hidden" onClick={onClose} aria-label="Fermer le menu" /> : null}
      <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-forest-950 text-white transition-transform duration-300 lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-6">
          <Link href="/" onClick={onClose} aria-label="Teranga ERP — accueil"><Brand dark /></Link>
          <button onClick={onClose} className="rounded-lg p-2 text-white/50 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Fermer"><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex-1 overflow-y-auto px-4 py-5">
          {navigation.map((group) => (
            <div key={group.label} className="mb-6">
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">{group.label}</p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link key={item.href} href={item.href} onClick={onClose} className={cn("group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition", active ? "bg-white/10 text-white shadow-sm" : "text-white/60 hover:bg-white/5 hover:text-white")}>
                      <Icon className={cn("h-[18px] w-[18px]", active ? "text-sand-400" : "text-white/40 group-hover:text-white/70")} />
                      <span>{item.label}</span>
                      {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-sand-400" /> : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="mb-2 px-3">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">Configuration</p>
            <Link href="/parametres" onClick={onClose} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition", pathname.startsWith("/parametres") ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white")}>
              <Settings className="h-[18px] w-[18px] text-white/40" />Paramètres
            </Link>
          </div>
        </nav>
        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2.5">
            {mode === "cloud" ? <Cloud className="h-4 w-4 text-emerald-300" /> : <Database className="h-4 w-4 text-sand-400" />}
            <div className="min-w-0 flex-1"><p className="text-[11px] font-semibold text-white/80">{mode === "cloud" ? "Espace synchronisé" : "Mode démonstration"}</p><p className="mt-0.5 truncate text-[10px] text-white/35">{mode === "cloud" ? user?.email : "Données locales"}</p></div>
          </div>
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <Avatar name={displayName} className="bg-sand-400 text-forest-950" />
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-white/80">{displayName}</p><p className="mt-0.5 truncate text-[10px] text-white/35">Administrateur</p></div>
            <button onClick={() => void signOut()} className="rounded-lg p-2 text-white/35 transition hover:bg-white/10 hover:text-white" title="Se déconnecter" aria-label="Se déconnecter"><LogOut className="h-4 w-4" /></button>
          </div>
        </div>
      </aside>
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, loading, data, user } = useERP();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.tagName === "SELECT";
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "/" && !typing) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setMobileOpen(false);
      setNotificationsOpen(false);
      setUserOpen(false);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [pathname]);

  useEffect(() => {
    if (!loading && mode === "auth" && pathname !== "/login") router.replace("/login");
  }, [loading, mode, pathname, router]);

  if (pathname === "/login") return <>{children}</>;
  if (loading) return <LoadingScreen />;
  if (mode === "auth") return <LoadingScreen />;

  const lowStock = data.products.filter((product) => product.quantity <= product.minStock);
  const overdue = data.invoices.filter((invoice) => invoice.status === "en retard");
  const title = pageTitles[pathname] ?? "Teranga ERP";
  const displayName = user?.user_metadata?.full_name || "Emmanuel Kairos";

  return (
    <div className="min-h-screen bg-[#f6f8f7]">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="min-h-screen lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button onClick={() => setMobileOpen(true)} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Ouvrir le menu"><Menu className="h-5 w-5" /></button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-bold text-forest-950 sm:text-base">{title}</p>
            <p className="mt-0.5 hidden text-[11px] text-slate-400 sm:block">Espace de travail · Dakar, Sénégal</p>
          </div>
          <button onClick={() => setSearchOpen(true)} className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs text-slate-400 transition hover:border-forest-300 hover:bg-forest-50 md:flex" aria-label="Ouvrir la recherche globale">
            <Search className="h-4 w-4" /><span>Rechercher…</span><kbd className="ml-5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">⌘ K</kbd>
          </button>
          <button onClick={() => setSearchOpen(true)} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 md:hidden" aria-label="Rechercher"><Search className="h-5 w-5" /></button>
          <div className="relative">
            <button onClick={() => setNotificationsOpen((value) => !value)} className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-forest-800" aria-label="Notifications"><Bell className="h-5 w-5" />{lowStock.length + overdue.length > 0 ? <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" /> : null}</button>
            {notificationsOpen ? (
              <div className="absolute right-0 top-12 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-modal animate-slide-up">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><p className="text-sm font-bold text-forest-950">Notifications</p><Badge tone="amber">{lowStock.length + overdue.length} alertes</Badge></div>
                <div className="max-h-80 overflow-y-auto p-2">
                  {overdue.slice(0, 2).map((invoice) => <Link href={`/ventes?search=${invoice.number}`} key={invoice.id} className="flex gap-3 rounded-xl p-3 hover:bg-red-50"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500" /><span><span className="block text-xs font-semibold text-slate-700">Facture en retard · {invoice.number}</span><span className="mt-1 block text-[11px] text-slate-400">{invoice.clientName} · échéance {formatDate(invoice.dueDate)}</span></span></Link>)}
                  {lowStock.slice(0, 3).map((product) => <Link href={`/produits?search=${product.sku}`} key={product.id} className="flex gap-3 rounded-xl p-3 hover:bg-amber-50"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-500" /><span><span className="block text-xs font-semibold text-slate-700">Stock faible · {product.name}</span><span className="mt-1 block text-[11px] text-slate-400">{product.quantity} restante(s), minimum {product.minStock}</span></span></Link>)}
                  {lowStock.length + overdue.length === 0 ? <p className="p-6 text-center text-sm text-slate-400">Aucune alerte pour le moment.</p> : null}
                </div>
                <Link href="/rapports" className="block border-t border-slate-100 px-4 py-3 text-center text-xs font-semibold text-forest-700 hover:bg-forest-50">Voir les rapports →</Link>
              </div>
            ) : null}
          </div>
          <div className="relative hidden sm:block">
            <button onClick={() => setUserOpen((value) => !value)} className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100"><Avatar name={displayName} /><ChevronDown className="h-4 w-4 text-slate-400" /></button>
            {userOpen ? <div className="absolute right-0 top-12 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-modal animate-slide-up"><div className="border-b border-slate-100 px-3 py-2"><p className="text-xs font-semibold text-slate-700">{displayName}</p><p className="mt-1 truncate text-[11px] text-slate-400">{mode === "cloud" ? "Compte Supabase connecté" : "Espace de démonstration"}</p></div><Link href="/parametres" className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-600 hover:bg-slate-100"><Settings className="h-4 w-4" />Paramètres du compte</Link><Link href="/login" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-600 hover:bg-slate-100"><CircleHelp className="h-4 w-4" />Connexion / Inscription</Link></div> : null}
          </div>
        </header>
        {mode === "demo" ? (
          <div className="border-b border-amber-100 bg-amber-50/70 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-[1500px] items-center gap-2 text-[11px] text-amber-800"><Database className="h-3.5 w-3.5 shrink-0" /><span><strong>Mode démonstration :</strong> vos modifications sont enregistrées sur cet appareil.</span><Link href="/parametres" className="ml-auto shrink-0 font-semibold underline decoration-amber-300 underline-offset-2 hover:text-amber-950">Connecter Supabase</Link></div>
          </div>
        ) : null}
        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
      </div>
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
