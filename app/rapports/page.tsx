"use client";

import { useState } from "react";
import { BarChart3, Download, Printer, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { useERP } from "@/lib/store";
import { downloadCSV, formatCurrency, formatNumber } from "@/lib/utils";
import { Badge, Card, PageHeader, SelectInput } from "@/components/ui";

function keyOf(date: string) {
  return date.slice(0, 7);
}

function labelOf(key: string) {
  return new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(new Date(`${key}-01T12:00:00`)).replace(".", "");
}

export default function ReportsPage() {
  const { data, notify } = useERP();
  const [range, setRange] = useState("6");
  const now = new Date();

  const count = Number(range) || 6;
  const monthly = Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1);
    const key = date.toISOString().slice(0, 7);
    const revenue = data.invoices.filter((invoice) => invoice.status !== "brouillon" && keyOf(invoice.issueDate) === key).reduce((sum, invoice) => sum + invoice.total, 0);
    const expenses = data.expenses.filter((expense) => expense.status === "payée" && keyOf(expense.expenseDate) === key).reduce((sum, expense) => sum + expense.amount, 0);
    return { key, label: labelOf(key), revenue, expenses, result: revenue - expenses };
  });

  const revenueTotal = monthly.reduce((sum, item) => sum + item.revenue, 0);
  const expenseTotal = monthly.reduce((sum, item) => sum + item.expenses, 0);
  const totals = { revenue: revenueTotal, expenses: expenseTotal, result: revenueTotal - expenseTotal, margin: revenueTotal > 0 ? (revenueTotal - expenseTotal) / revenueTotal * 100 : 0 };

  const topClients = Object.entries(
    data.invoices
      .filter((invoice) => invoice.status !== "brouillon")
      .reduce<Record<string, number>>((groups, invoice) => ({ ...groups, [invoice.clientName]: (groups[invoice.clientName] ?? 0) + invoice.total }), {}),
  ).map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount).slice(0, 5);

  const topProducts = Object.values(
    data.invoices
      .filter((invoice) => invoice.status !== "brouillon")
      .reduce<Record<string, { name: string; quantity: number; amount: number }>>((invoiceGroups, invoice) => (
        invoice.items.reduce((groups, line) => {
          const name = line.description.replace(/ × \d+$/, "");
          const current = groups[name] ?? { name, quantity: 0, amount: 0 };
          return { ...groups, [name]: { name, quantity: current.quantity + (Number(line.quantity) || 0), amount: current.amount + (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0) } };
        }, invoiceGroups)
      ), {}),
  ).sort((a, b) => b.amount - a.amount).slice(0, 5);

  const categories = Object.entries(
    data.expenses
      .filter((expense) => expense.status === "payée")
      .reduce<Record<string, number>>((groups, expense) => ({ ...groups, [expense.category]: (groups[expense.category] ?? 0) + expense.amount }), {}),
  ).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  const maxCategory = Math.max(...categories.map((item) => item.amount), 1);
  const maxMonthly = Math.max(...monthly.flatMap((item) => [item.revenue, item.expenses]), 1);

  const exportReport = () => {
    downloadCSV(`teranga-rapport-${now.toISOString().slice(0, 10)}.csv`, monthly.map((item) => ({ Mois: item.key, "Chiffre d’affaires": item.revenue, Dépenses: item.expenses, Résultat: item.result })));
    notify("Rapport mensuel exporté en CSV.", "success");
  };

  const cards = [
    { label: "Chiffre d’affaires", value: totals.revenue, icon: TrendingUp, color: "text-forest-700 bg-forest-50" },
    { label: "Dépenses", value: totals.expenses, icon: TrendingDown, color: "text-red-600 bg-red-50" },
    { label: "Résultat net", value: totals.result, icon: Wallet, color: "text-blue-700 bg-blue-50" },
  ];

  return (
    <>
      <PageHeader title="Rapports & analyses" description="Transformez vos opérations en décisions éclairées pour votre entreprise." actions={<><SelectInput value={range} onChange={(event) => setRange(event.target.value)} className="w-36" aria-label="Période du rapport"><option value="6">6 derniers mois</option><option value="12">12 derniers mois</option></SelectInput><ButtonReport onClick={() => window.print()} /><ButtonExport onClick={exportReport} /></>} />
      <div className="grid gap-4 sm:grid-cols-3">{cards.map((card) => { const Icon = card.icon; return <Card key={card.label} className="p-5"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">{card.label}</span><span className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.color}`}><Icon className="h-4 w-4" /></span></div><p className="mt-3 font-display text-2xl font-extrabold text-forest-950">{formatCurrency(card.value, true)}</p><p className="mt-2 text-[11px] text-slate-400">Sur la période sélectionnée</p></Card>; })}</div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between"><div><h2 className="section-title">Ventes vs dépenses</h2><p className="mt-1 text-xs text-slate-400">Comparaison mensuelle en FCFA</p></div><Badge tone="blue"><BarChart3 className="h-3 w-3" />{range} mois</Badge></div>
          <div className="mt-8 flex h-56 items-end gap-2 overflow-x-auto pb-2 sm:gap-4">
            {monthly.map((item) => <div key={item.key} className="flex min-w-[44px] flex-1 flex-col items-center gap-2"><div className="flex h-40 w-full items-end justify-center gap-1"><div className="w-3 rounded-t-md bg-forest-600 transition hover:bg-forest-800 sm:w-4" style={{ height: `${Math.max(item.revenue > 0 ? 4 : 0, (item.revenue / maxMonthly) * 100)}%` }} title={`Ventes : ${formatCurrency(item.revenue)}`} /><div className="w-3 rounded-t-md bg-sand-400 transition hover:bg-sand-600 sm:w-4" style={{ height: `${Math.max(item.expenses > 0 ? 4 : 0, (item.expenses / maxMonthly) * 100)}%` }} title={`Dépenses : ${formatCurrency(item.expenses)}`} /></div><span className="text-[10px] font-medium capitalize text-slate-400">{item.label}</span></div>)}
          </div>
          <div className="mt-5 flex items-center justify-center gap-5 text-[11px] text-slate-500"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-forest-600" />Chiffre d’affaires</span><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-sand-400" />Dépenses</span></div>
        </Card>
        <Card className="p-5 sm:p-6"><div><h2 className="section-title">Rentabilité</h2><p className="mt-1 text-xs text-slate-400">Marge après charges payées</p></div><div className="mt-8 flex items-end gap-2"><span className="font-display text-5xl font-extrabold tracking-tight text-forest-900">{totals.margin.toFixed(1)}</span><span className="pb-1 text-lg font-bold text-forest-600">%</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-forest-600" style={{ width: `${Math.min(100, Math.max(0, totals.margin))}%` }} /></div><p className="mt-4 text-xs leading-5 text-slate-500">{totals.result >= 0 ? "Votre activité dégage un résultat positif sur cette période." : "Vos charges dépassent les ventes. Examinez les catégories de dépenses."}</p><div className="mt-6 rounded-xl bg-slate-50 p-3 text-xs text-slate-500"><span className="font-semibold text-slate-700">Résultat net :</span><br /><span className="mt-1 block text-base font-bold text-forest-900">{formatCurrency(totals.result)}</span></div></Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card className="overflow-hidden"><div className="border-b border-slate-100 px-5 py-5"><h2 className="section-title">Meilleurs clients</h2><p className="mt-1 text-xs text-slate-400">Classement par montant facturé</p></div><div className="divide-y divide-slate-100 px-5">{topClients.map((client, index) => <div key={client.name} className="flex items-center gap-3 py-4"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-50 text-xs font-bold text-forest-700">{index + 1}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-700">{client.name}</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-forest-500" style={{ width: `${(client.amount / Math.max(topClients[0]?.amount || 1, 1)) * 100}%` }} /></div></div><span className="text-sm font-bold text-forest-900">{formatCurrency(client.amount, true)}</span></div>)}{topClients.length === 0 ? <p className="py-10 text-center text-sm text-slate-400">Aucune vente sur la période.</p> : null}</div></Card>
        <Card className="overflow-hidden"><div className="border-b border-slate-100 px-5 py-5"><h2 className="section-title">Produits les plus vendus</h2><p className="mt-1 text-xs text-slate-400">Quantités et montant généré</p></div><div className="divide-y divide-slate-100 px-5">{topProducts.map((product) => <div key={product.name} className="flex items-center gap-3 py-4"><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-700">{product.name}</p><p className="mt-1 text-[11px] text-slate-400">{formatNumber(product.quantity)} unité(s) vendue(s)</p></div><span className="text-sm font-bold text-forest-900">{formatCurrency(product.amount, true)}</span></div>)}{topProducts.length === 0 ? <p className="py-10 text-center text-sm text-slate-400">Aucune vente enregistrée.</p> : null}</div></Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
        <Card className="overflow-hidden"><div className="border-b border-slate-100 px-5 py-5"><h2 className="section-title">Détail mensuel</h2></div><div className="overflow-x-auto"><table className="w-full min-w-[560px]"><thead><tr className="table-head"><th className="px-5 py-3">Mois</th><th className="px-5 py-3 text-right">Ventes</th><th className="px-5 py-3 text-right">Dépenses</th><th className="px-5 py-3 text-right">Résultat</th></tr></thead><tbody className="divide-y divide-slate-100">{[...monthly].reverse().map((item) => <tr key={item.key}><td className="table-cell font-semibold capitalize text-slate-700">{item.label} {item.key.slice(0, 4)}</td><td className="table-cell text-right">{formatCurrency(item.revenue)}</td><td className="table-cell text-right text-red-600">{formatCurrency(item.expenses)}</td><td className={`table-cell text-right font-bold ${item.result >= 0 ? "text-forest-700" : "text-red-600"}`}>{formatCurrency(item.result)}</td></tr>)}</tbody></table></div></Card>
        <Card className="p-5 sm:p-6"><h2 className="section-title"> Charges par catégorie</h2><p className="mt-1 text-xs text-slate-400">Répartition des dépenses payées</p><div className="mt-6 space-y-4">{categories.slice(0, 7).map((category) => <div key={category.category}><div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="truncate text-slate-500">{category.category}</span><span className="font-semibold text-slate-700">{formatCurrency(category.amount, true)}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-sand-400" style={{ width: `${(category.amount / maxCategory) * 100}%` }} /></div></div>)}{categories.length === 0 ? <p className="py-10 text-center text-sm text-slate-400">Aucune dépense payée.</p> : null}</div></Card>
      </div>
    </>
  );
}

function ButtonExport({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="btn-primary"><Download className="h-4 w-4" />Exporter CSV</button>;
}

function ButtonReport({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="btn-secondary"><Printer className="h-4 w-4" />Imprimer</button>;
}
