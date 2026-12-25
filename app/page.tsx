"use client";

import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  Package,
  Plus,
  ReceiptText,
  TrendingUp,
  Users,
  WalletCards,
} from "lucide-react";
import { useERP } from "@/lib/store";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { Avatar, Badge, Card, PageHeader, statusTone } from "@/components/ui";

const monthFormatter = new Intl.DateTimeFormat("fr-FR", { month: "short" });

function monthKey(date: string) {
  return date.slice(0, 7);
}

function monthLabel(key: string) {
  const date = new Date(`${key}-01T12:00:00`);
  return monthFormatter.format(date).replace(".", "");
}

function RevenueChart({ values }: { values: Array<{ key: string; label: string; value: number }> }) {
  const width = 760;
  const height = 230;
  const left = 48;
  const right = 18;
  const top = 18;
  const bottom = 38;
  const max = Math.max(...values.map((item) => item.value), 1);
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const points = values.map((item, index) => ({
    ...item,
    x: left + (values.length === 1 ? chartWidth / 2 : (index / (values.length - 1)) * chartWidth),
    y: top + chartHeight - (item.value / max) * chartHeight,
  }));
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `${left},${top + chartHeight} ${line} ${left + chartWidth},${top + chartHeight}`;
  const ticks = [0, 0.5, 1].map((ratio) => ({ y: top + chartHeight - ratio * chartHeight, value: max * ratio }));

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[540px]" role="img" aria-label="Évolution du chiffre d’affaires sur six mois">
        <defs>
          <linearGradient id="revenue-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#427a67" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#427a67" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((tick) => (
          <g key={tick.y}>
            <line x1={left} x2={width - right} y1={tick.y} y2={tick.y} stroke="#e8eeeb" strokeDasharray="4 5" />
            <text x={left - 10} y={tick.y + 4} textAnchor="end" fill="#94a3b8" fontSize="10">{tick.value >= 1000000 ? `${(tick.value / 1000000).toFixed(1)} M` : formatNumber(tick.value)}</text>
          </g>
        ))}
        <polygon points={area} fill="url(#revenue-area)" />
        <polyline points={line} fill="none" stroke="#306152" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point) => (
          <g key={point.key}>
            <circle cx={point.x} cy={point.y} r="5" fill="#fff" stroke="#306152" strokeWidth="3" />
            <text x={point.x} y={height - 12} textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="600">{point.label}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function ExpenseDonut({ expenses }: { expenses: Array<{ category: string; amount: number }> }) {
  const colors = ["#306152", "#c5a36d", "#7c9a8d", "#d8c39f", "#91b9a8", "#a37340"];
  const total = expenses.reduce((sum, item) => sum + item.amount, 0) || 1;
  const segments = expenses.map((item, index) => {
    const start = expenses.slice(0, index).reduce((sum, previous) => sum + previous.amount, 0) / total * 100;
    const end = start + (item.amount / total) * 100;
    return `${colors[index % colors.length]} ${start}% ${end}%`;
  });
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-36 w-36 shrink-0 rounded-full" style={{ background: `conic-gradient(${segments.length ? segments.join(",") : "#e2e8f0 0% 100%"})` }}>
        <div className="absolute inset-[18px] flex flex-col items-center justify-center rounded-full bg-white text-center"><span className="text-[10px] font-medium text-slate-400">Total</span><span className="mt-1 font-display text-sm font-extrabold text-forest-950">{formatCurrency(total, true)}</span></div>
      </div>
      <div className="w-full flex-1 space-y-2.5">
        {expenses.slice(0, 5).map((item, index) => (
          <div key={item.category} className="flex items-center gap-2 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ background: colors[index % colors.length] }} /><span className="flex-1 truncate text-slate-500">{item.category}</span><span className="font-semibold text-slate-700">{Math.round((item.amount / total) * 100)} %</span></div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data, user } = useERP();
  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || "Emmanuel";
  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);
  const previousDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonth = previousDate.toISOString().slice(0, 7);

  const activeInvoices = data.invoices.filter((invoice) => invoice.status !== "brouillon");
  const revenue = activeInvoices.reduce((sum, invoice) => sum + invoice.total, 0);
  const collected = data.invoices.filter((invoice) => invoice.status === "payée").reduce((sum, invoice) => sum + invoice.total, 0);
  const expenses = data.expenses.filter((expense) => expense.status === "payée").reduce((sum, expense) => sum + expense.amount, 0);
  const monthRevenue = activeInvoices.filter((invoice) => monthKey(invoice.issueDate) === currentMonth).reduce((sum, invoice) => sum + invoice.total, 0);
  const previousRevenue = activeInvoices.filter((invoice) => monthKey(invoice.issueDate) === previousMonth).reduce((sum, invoice) => sum + invoice.total, 0);
  const trend = previousRevenue > 0 ? ((monthRevenue - previousRevenue) / previousRevenue) * 100 : 0;
  const stats = { revenue, collected, expenses, profit: collected - expenses, monthRevenue, trend };

  const chartValues = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const key = date.toISOString().slice(0, 7);
    const value = data.invoices.filter((invoice) => invoice.status !== "brouillon" && monthKey(invoice.issueDate) === key).reduce((sum, invoice) => sum + invoice.total, 0);
    return { key, label: monthLabel(key), value };
  });

  const expenseCategories = Object.entries(
    data.expenses
      .filter((expense) => expense.status === "payée" && monthKey(expense.expenseDate) === currentMonth)
      .reduce<Record<string, number>>((groups, expense) => ({ ...groups, [expense.category]: (groups[expense.category] ?? 0) + expense.amount }), {}),
  ).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);

  const lowStock = data.products.filter((product) => product.quantity <= product.minStock).sort((a, b) => a.quantity / Math.max(a.minStock, 1) - b.quantity / Math.max(b.minStock, 1));
  const recentInvoices = [...data.invoices].sort((a, b) => b.issueDate.localeCompare(a.issueDate)).slice(0, 5);
  const activeEmployees = data.employees.filter((employee) => employee.status === "actif").length;
  const cards = [
    { label: "Chiffre d’affaires", value: stats.revenue, icon: CircleDollarSign, note: `${formatCurrency(stats.monthRevenue, true)} ce mois-ci`, color: "bg-forest-50 text-forest-700" },
    { label: "Encaissé", value: stats.collected, icon: Banknote, note: `${data.invoices.filter((invoice) => invoice.status === "payée").length} factures payées`, color: "bg-emerald-50 text-emerald-700" },
    { label: "Dépenses", value: stats.expenses, icon: WalletCards, note: `${data.expenses.filter((expense) => expense.status === "à payer").length} paiements à venir`, color: "bg-amber-50 text-amber-700" },
    { label: "Solde net", value: stats.profit, icon: TrendingUp, note: stats.profit >= 0 ? "Activité rentable" : "À surveiller", color: "bg-blue-50 text-blue-700" },
  ];

  return (
    <>
      <PageHeader
        title={`Bonjour, ${firstName} 👋`}
        description="Voici la situation de votre entreprise en un coup d’œil."
        actions={<><Link href="/rapports" className="btn-secondary"><CalendarDays className="h-4 w-4" />Rapport mensuel</Link><Link href="/ventes?new=1" className="btn-primary"><Plus className="h-4 w-4" />Nouvelle facture</Link></>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="flex items-start justify-between"><span className="text-xs font-semibold text-slate-500">{card.label}</span><span className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.color}`}><Icon className="h-[18px] w-[18px]" /></span></div>
              <p className="mt-3 font-display text-[26px] font-extrabold tracking-tight text-forest-950">{formatCurrency(card.value, true)}</p>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">{card.label === "Chiffre d’affaires" && stats.trend !== 0 ? <span className={`inline-flex items-center gap-0.5 font-semibold ${stats.trend >= 0 ? "text-emerald-600" : "text-red-500"}`}>{stats.trend >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}{Math.abs(stats.trend).toFixed(1)} %</span> : null}<span className="truncate">{card.note}</span></div>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)]">
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div><h2 className="section-title">Évolution des ventes</h2><p className="mt-1 text-xs text-slate-400">Chiffre d’affaires des six derniers mois</p></div>
            <Badge tone="green"><TrendingUp className="h-3 w-3" />6 mois</Badge>
          </div>
          <div className="px-3 pb-3 pt-5 sm:px-5"><RevenueChart values={chartValues} /></div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="mb-6 flex items-start justify-between"><div><h2 className="section-title">Répartition des dépenses</h2><p className="mt-1 text-xs text-slate-400">Par catégorie ce mois-ci</p></div><Link href="/depenses" className="text-xs font-semibold text-forest-700 hover:text-forest-900">Détails →</Link></div>
          <ExpenseDonut expenses={expenseCategories} />
          <div className="mt-6 flex items-center gap-3 rounded-xl bg-forest-50 p-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-forest-700"><Users className="h-4 w-4" /></span><div><p className="text-xs font-semibold text-forest-900">{activeEmployees} collaborateur{activeEmployees > 1 ? "s" : ""} actif{activeEmployees > 1 ? "s" : ""}</p><p className="mt-0.5 text-[11px] text-forest-600">Équipe et paie à jour</p></div><Link href="/employes" className="ml-auto text-forest-600">→</Link></div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6"><div><h2 className="section-title">Factures récentes</h2><p className="mt-1 text-xs text-slate-400">Vos dernières opérations commerciales</p></div><Link href="/ventes" className="text-xs font-semibold text-forest-700 hover:text-forest-900">Tout voir →</Link></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse">
              <thead><tr className="table-head"><th className="px-5 py-3">Facture</th><th className="px-5 py-3">Client</th><th className="px-5 py-3">Échéance</th><th className="px-5 py-3">Statut</th><th className="px-5 py-3 text-right">Montant</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {recentInvoices.map((invoice) => <tr key={invoice.id} className="transition hover:bg-slate-50/70"><td className="table-cell"><Link href={`/ventes?search=${invoice.number}`} className="font-semibold text-forest-800 hover:underline">{invoice.number}</Link></td><td className="table-cell"><div className="flex items-center gap-2.5"><Avatar name={invoice.clientName} className="h-7 w-7 text-[10px]" /><span className="font-medium text-slate-700">{invoice.clientName}</span></div></td><td className="table-cell whitespace-nowrap">{formatDate(invoice.dueDate)}</td><td className="table-cell"><Badge tone={statusTone(invoice.status)}>{invoice.status}</Badge></td><td className="table-cell text-right font-bold text-forest-950">{formatCurrency(invoice.total)}</td></tr>)}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5"><div><h2 className="section-title">Alertes de stock</h2><p className="mt-1 text-xs text-slate-400">Produits à réapprovisionner</p></div><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><Package className="h-4 w-4" /></span></div>
          <div className="divide-y divide-slate-100 px-5">
            {lowStock.slice(0, 4).map((product) => <Link href={`/produits?search=${product.sku}`} key={product.id} className="flex items-center gap-3 py-4 transition hover:bg-slate-50"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><Package className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-700">{product.name}</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${product.quantity === 0 ? "bg-red-500" : "bg-amber-400"}`} style={{ width: `${Math.min(100, (product.quantity / Math.max(product.minStock, 1)) * 100)}%` }} /></div></div><div className="text-right"><p className="text-xs font-bold text-slate-700">{product.quantity}</p><p className="mt-0.5 text-[10px] text-slate-400">min. {product.minStock}</p></div></Link>)}
            {lowStock.length === 0 ? <div className="py-10 text-center text-sm text-slate-400">Tout le stock est au niveau souhaité.</div> : null}
          </div>
          <div className="border-t border-slate-100 p-4"><Link href="/produits" className="btn-secondary w-full"><Package className="h-4 w-4" />Gérer le stock</Link></div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Link href="/clients?new=1" className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition hover:border-forest-300 hover:shadow-lg"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest-700"><Users className="h-5 w-5" /></span><span className="flex-1"><span className="block text-sm font-bold text-forest-950">Ajouter un client</span><span className="mt-1 block text-xs text-slate-400">Constituer votre carnet d’adresses</span></span><Plus className="h-4 w-4 text-slate-300 transition group-hover:text-forest-600" /></Link>
        <Link href="/produits?new=1" className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition hover:border-forest-300 hover:shadow-lg"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Package className="h-5 w-5" /></span><span className="flex-1"><span className="block text-sm font-bold text-forest-950">Nouveau produit</span><span className="mt-1 block text-xs text-slate-400">Mettre à jour votre catalogue</span></span><Plus className="h-4 w-4 text-slate-300 transition group-hover:text-forest-600" /></Link>
        <Link href="/depenses?new=1" className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition hover:border-forest-300 hover:shadow-lg"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><ReceiptText className="h-5 w-5" /></span><span className="flex-1"><span className="block text-sm font-bold text-forest-950">Saisir une dépense</span><span className="mt-1 block text-xs text-slate-400">Garder vos finances à jour</span></span><Plus className="h-4 w-4 text-slate-300 transition group-hover:text-forest-600" /></Link>
      </div>
      <div className="mt-6 flex items-center gap-2 text-[11px] text-slate-400"><Clock3 className="h-3.5 w-3.5" />Dernière actualisation : {formatDate(now.toISOString().slice(0, 10), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
    </>
  );
}
