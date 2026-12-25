"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Edit3, Plus, ReceiptText, ShoppingBag, Trash2, X } from "lucide-react";
import { useERP } from "@/lib/store";
import type { EntityName, Invoice, LineItem, Purchase } from "@/lib/types";
import { addDaysISO, downloadCSV, formatCurrency, formatDate, formatNumber, todayISO, uid } from "@/lib/utils";
import { Avatar, Badge, Button, Card, EmptyState, Field, Modal, PageHeader, SearchInput, SelectInput, Textarea, TextInput, statusTone } from "@/components/ui";

type DocumentType = "invoices" | "purchases";
type DocumentItem = Invoice | Purchase;

function nextNumber(type: DocumentType, items: DocumentItem[]) {
  const prefix = type === "invoices" ? "FAC" : "CMD";
  const year = new Date().getFullYear();
  const max = items.reduce((highest, item) => {
    const match = item.number.match(/(\d+)$/);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);
  return `${prefix}-${year}-${String(max + 1).padStart(4, "0")}`;
}

function blankLine(): LineItem {
  return { id: uid("line"), description: "", quantity: 1, unitPrice: 0 };
}

export function DocumentsModule({ type }: { type: DocumentType }) {
  const { data, addItem, updateItem, deleteItem, notify } = useERP();
  const isInvoice = type === "invoices";
  const items = (isInvoice ? data.invoices : data.purchases) as DocumentItem[];
  const contacts = isInvoice ? data.clients : data.suppliers;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DocumentItem | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const handledQuery = useRef(false);

  const title = isInvoice ? "Ventes & factures" : "Achats";
  const singular = isInvoice ? "facture" : "commande";
  const newLabel = isInvoice ? "Nouvelle facture" : "Nouvelle commande";

  const openNew = () => {
    setEditing(null);
    setForm({
      id: "",
      createdAt: new Date().toISOString(),
      number: nextNumber(type, items),
      ...(isInvoice ? { clientId: "", clientName: "", issueDate: todayISO(), dueDate: addDaysISO(30), status: "en attente", taxRate: 18 } : { supplierId: "", supplierName: "", orderDate: todayISO(), expectedDate: addDaysISO(14), status: "en cours" }),
      items: [blankLine()],
      notes: "",
    });
    setModalOpen(true);
  };

  const openEdit = (item: DocumentItem) => {
    setEditing(item);
    setForm({ ...item, items: item.items?.length ? item.items.map((line) => ({ ...line })) : [blankLine()] });
    setModalOpen(true);
  };

  useEffect(() => {
    if (handledQuery.current) return;
    handledQuery.current = true;
    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const search = params.get("search");
      if (search) setQuery(search);
      if (params.get("new") === "1") openNew();
    }, 0);
    return () => window.clearTimeout(timeout);
    // Read the opening query once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("fr");
    return items.filter((item) => {
      const contactName = isInvoice ? (item as Invoice).clientName : (item as Purchase).supplierName;
      const matchesQuery = !term || `${item.number} ${contactName} ${item.notes}`.toLocaleLowerCase("fr").includes(term);
      const matchesFilter = !filter || item.status === filter;
      return matchesQuery && matchesFilter;
    });
  }, [items, query, filter, isInvoice]);

  const lines = Array.isArray(form.items) ? form.items as LineItem[] : [];
  const subtotal = lines.reduce((sum, line) => sum + Number(line.quantity || 0) * Number(line.unitPrice || 0), 0);
  const taxRate = Number(form.taxRate || 0);
  const tax = subtotal * taxRate / 100;
  const total = subtotal + (isInvoice ? tax : 0);

  const updateForm = (name: string, value: string) => setForm((current) => ({ ...current, [name]: value }));
  const updateLine = (index: number, name: string, value: string | number) => {
    setForm((current: Record<string, any>) => ({ ...current, items: current.items.map((line: LineItem, lineIndex: number) => lineIndex === index ? { ...line, [name]: value } : line) }));
  };
  const selectProduct = (index: number, productId: string) => {
    const product = data.products.find((item) => item.id === productId);
    setForm((current: Record<string, any>) => ({
      ...current,
      items: current.items.map((line: LineItem, lineIndex: number) => lineIndex === index ? { ...line, productId, description: product?.name ?? line.description, unitPrice: product ? (isInvoice ? product.price : product.cost) : line.unitPrice } : line),
    }));
  };
  const selectContact = (contactId: string) => {
    const contact = contacts.find((item) => item.id === contactId);
    setForm((current: Record<string, any>) => ({
      ...current,
      ...(isInvoice ? { clientId: contactId, clientName: contact?.company || contact?.name || "" } : { supplierId: contactId, supplierName: contact?.company || contact?.name || "" }),
    }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const contactId = isInvoice ? form.clientId : form.supplierId;
    if (!contactId) {
      notify(`Sélectionnez un ${isInvoice ? "client" : "fournisseur"}.`, "error");
      return;
    }
    if (!form.number?.trim()) {
      notify("Le numéro du document est obligatoire.", "error");
      return;
    }
    const invalidLine = lines.length === 0 || lines.some((line) => (
      !String(line.description ?? "").trim()
      || !Number.isFinite(Number(line.quantity))
      || Number(line.quantity) <= 0
      || !Number.isFinite(Number(line.unitPrice))
      || Number(line.unitPrice) < 0
    ));
    if (invalidLine) {
      notify("Vérifiez toutes les lignes : description, quantité positive et prix valide sont requis.", "error");
      return;
    }
    const startDate = isInvoice ? form.issueDate : form.orderDate;
    const endDate = isInvoice ? form.dueDate : form.expectedDate;
    if (!startDate || !endDate || endDate < startDate) {
      notify(isInvoice ? "La date d’échéance doit suivre la date de facturation." : "La date de livraison doit suivre la date de commande.", "error");
      return;
    }
    if (isInvoice && (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100)) {
      notify("Le taux de TVA doit être compris entre 0 et 100 %.", "error");
      return;
    }
    const validLines = lines;
    const payload = {
      ...form,
      ...(isInvoice ? { subtotal, tax: Math.round(tax), total: Math.round(total), taxRate } : { total: Math.round(subtotal) }),
      items: validLines.map((line) => ({ ...line, quantity: Number(line.quantity), unitPrice: Number(line.unitPrice) })),
      id: editing?.id || "",
      createdAt: editing?.createdAt || new Date().toISOString(),
    };
    setSaving(true);
    try {
      if (editing) {
        await (updateItem as unknown as (key: EntityName, item: any) => Promise<void>)(type, payload);
        notify(`${singular === "facture" ? "Facture" : "Commande"} mise à jour.`, "success");
      } else {
        await (addItem as unknown as (key: EntityName, item: any) => Promise<void>)(type, payload);
        notify(`${singular === "facture" ? "Facture" : "Commande"} créée.`, "success");
      }
      setModalOpen(false);
      setEditing(null);
    } catch {
      // The store displays the detailed error notification.
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteItem(type, deleteTarget.id);
      notify(`${singular === "facture" ? "Facture" : "Commande"} supprimée.`, "success");
      setDeleteTarget(null);
    } catch {
      // The store displays the detailed error notification.
    } finally {
      setDeleting(false);
    }
  };

  const exportData = () => {
    downloadCSV(`teranga-${type}-${todayISO()}.csv`, filtered.map((item) => ({
      Numéro: item.number,
      [isInvoice ? "Client" : "Fournisseur"]: isInvoice ? (item as Invoice).clientName : (item as Purchase).supplierName,
      Date: isInvoice ? (item as Invoice).issueDate : (item as Purchase).orderDate,
      Statut: item.status,
      Total: item.total,
    })));
    notify("Export CSV généré.", "success");
  };

  const statuses = isInvoice ? ["payée", "en attente", "en retard", "brouillon"] : ["reçu", "en cours", "brouillon"];
  const contactName = (item: DocumentItem) => isInvoice ? (item as Invoice).clientName : (item as Purchase).supplierName;
  const documentDate = (item: DocumentItem) => isInvoice ? (item as Invoice).issueDate : (item as Purchase).orderDate;
  const summary = isInvoice ? [
    { label: "Chiffre d’affaires", value: formatCurrency(items.filter((item) => item.status !== "brouillon").reduce((sum, item) => sum + item.total, 0), true), tone: "bg-forest-500" },
    { label: "Encaissé", value: formatCurrency(items.filter((item) => item.status === "payée").reduce((sum, item) => sum + item.total, 0), true), tone: "bg-emerald-500" },
    { label: "À encaisser", value: formatCurrency(items.filter((item) => item.status === "en attente" || item.status === "en retard").reduce((sum, item) => sum + item.total, 0), true), tone: "bg-amber-500" },
    { label: "Factures", value: formatNumber(items.length), tone: "bg-blue-500" },
  ] : [
    { label: "Total commandes", value: formatCurrency(items.reduce((sum, item) => sum + item.total, 0), true), tone: "bg-forest-500" },
    { label: "Reçues", value: formatCurrency(items.filter((item) => item.status === "reçu").reduce((sum, item) => sum + item.total, 0), true), tone: "bg-emerald-500" },
    { label: "En cours", value: formatCurrency(items.filter((item) => item.status === "en cours").reduce((sum, item) => sum + item.total, 0), true), tone: "bg-amber-500" },
    { label: "Commandes", value: formatNumber(items.length), tone: "bg-blue-500" },
  ];

  return (
    <>
      <PageHeader title={title} description={isInvoice ? "Créez vos factures, suivez les encaissements et gardez vos clients informés." : "Suivez vos commandes fournisseurs, vos réceptions et vos approvisionnements."} actions={<><Button variant="secondary" onClick={exportData} disabled={filtered.length === 0}><Download className="h-4 w-4" />Exporter</Button><Button onClick={openNew}><Plus className="h-4 w-4" />{newLabel}</Button></>} />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{summary.map((item) => <Card key={item.label} className="flex items-center justify-between p-4"><div><p className="text-[11px] font-medium text-slate-400">{item.label}</p><p className="mt-1 font-display text-lg font-extrabold text-forest-950">{item.value}</p></div><span className={`h-2 w-2 rounded-full ${item.tone}`} /></Card>)}</div>
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder={isInvoice ? "Rechercher une facture ou un client…" : "Rechercher une commande ou un fournisseur…"} className="w-full sm:max-w-sm" /><div className="flex items-center gap-2"><SelectInput value={filter} onChange={(event) => setFilter(event.target.value)} className="w-full sm:w-44" aria-label="Filtrer par statut"><option value="">Tous les statuts</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</SelectInput><span className="whitespace-nowrap text-xs text-slate-400">{filtered.length} résultat{filtered.length > 1 ? "s" : ""}</span></div></div>
        {filtered.length === 0 ? <EmptyState icon={isInvoice ? <ReceiptText className="h-6 w-6" /> : <ShoppingBag className="h-6 w-6" />} title={query || filter ? "Aucun résultat" : `Aucune ${singular} pour le moment`} description={query || filter ? "Essayez de modifier votre recherche ou vos filtres." : `Commencez par créer votre première ${singular}.`} action={<Button onClick={openNew}><Plus className="h-4 w-4" />{newLabel}</Button>} /> : <div className="overflow-x-auto"><table className="w-full min-w-[820px] border-collapse"><thead><tr className="table-head"><th className="px-5 py-3">Numéro</th><th className="px-5 py-3">{isInvoice ? "Client" : "Fournisseur"}</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Lignes</th><th className="px-5 py-3">Statut</th><th className="px-5 py-3 text-right">Total</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((item) => <tr key={item.id} className="transition hover:bg-slate-50/70"><td className="table-cell font-semibold text-forest-800">{item.number}</td><td className="table-cell"><div className="flex items-center gap-2.5"><Avatar name={contactName(item)} className="h-7 w-7 text-[10px]" /><span className="font-medium text-slate-700">{contactName(item)}</span></div></td><td className="table-cell whitespace-nowrap">{formatDate(documentDate(item))}</td><td className="table-cell">{item.items?.length || 0} article{item.items?.length > 1 ? "s" : ""}</td><td className="table-cell"><Badge tone={statusTone(item.status)}>{item.status}</Badge></td><td className="table-cell text-right font-bold text-forest-950">{formatCurrency(item.total)}</td><td className="table-cell"><div className="flex justify-end gap-1"><button onClick={() => openEdit(item)} className="rounded-lg p-2 text-slate-400 hover:bg-forest-50 hover:text-forest-700" aria-label="Modifier"><Edit3 className="h-4 w-4" /></button><button onClick={() => setDeleteTarget(item)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div>}
      </Card>

      <Modal open={modalOpen} onClose={() => { if (!saving) setModalOpen(false); }} title={editing ? `Modifier ${singular}` : newLabel} description={isInvoice ? "Renseignez le client, les articles et la TVA." : "Renseignez le fournisseur, les articles et les dates de livraison."} size="xl">
        <form onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Numéro *"><TextInput value={form.number ?? ""} onChange={(event) => updateForm("number", event.target.value)} required /></Field>
            <Field label={isInvoice ? "Client *" : "Fournisseur *"}><SelectInput value={isInvoice ? form.clientId ?? "" : form.supplierId ?? ""} onChange={(event) => selectContact(event.target.value)} required><option value="">Sélectionner…</option>{contacts.map((contact) => <option key={contact.id} value={contact.id}>{contact.company || contact.name} · {contact.name}</option>)}</SelectInput></Field>
            <Field label={isInvoice ? "Date de facturation *" : "Date de commande *"}><TextInput type="date" value={isInvoice ? form.issueDate ?? "" : form.orderDate ?? ""} onChange={(event) => updateForm(isInvoice ? "issueDate" : "orderDate", event.target.value)} required /></Field>
            <Field label={isInvoice ? "Date d’échéance *" : "Date de livraison prévue *"}><TextInput type="date" value={isInvoice ? form.dueDate ?? "" : form.expectedDate ?? ""} onChange={(event) => updateForm(isInvoice ? "dueDate" : "expectedDate", event.target.value)} required /></Field>
            <Field label="Statut *"><SelectInput value={form.status ?? ""} onChange={(event) => updateForm("status", event.target.value)}>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</SelectInput></Field>
            {isInvoice ? <Field label="TVA (%)"><TextInput type="number" min="0" max="100" step="0.1" value={form.taxRate ?? 18} onChange={(event) => updateForm("taxRate", event.target.value)} /></Field> : <div />}
          </div>

          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between"><div><h3 className="text-sm font-bold text-forest-950">Articles</h3><p className="mt-1 text-xs text-slate-400">Sélectionnez un produit ou saisissez une description libre.</p></div><Button type="button" variant="secondary" onClick={() => setForm((current: Record<string, any>) => ({ ...current, items: [...current.items, blankLine()] }))}><Plus className="h-4 w-4" />Ajouter une ligne</Button></div>
            <div className="space-y-3">
              {lines.map((line, index) => <div key={line.id} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3"><div className="grid gap-3 md:grid-cols-[1.4fr_1fr_0.7fr_0.9fr_auto] md:items-end"><Field label="Produit / référence"><SelectInput value={line.productId ?? ""} onChange={(event) => selectProduct(index, event.target.value)}><option value="">Article libre</option>{data.products.map((product) => <option key={product.id} value={product.id}>{product.sku} · {product.name}</option>)}</SelectInput></Field><Field label="Description *"><TextInput value={line.description} onChange={(event) => updateLine(index, "description", event.target.value)} placeholder="Description de l’article" required /></Field><Field label="Qté *"><TextInput type="number" min="0.01" step="0.01" value={line.quantity} onChange={(event) => updateLine(index, "quantity", event.target.value)} required /></Field><Field label="PU (FCFA) *"><TextInput type="number" min="0" step="100" value={line.unitPrice} onChange={(event) => updateLine(index, "unitPrice", event.target.value)} required /></Field><button type="button" onClick={() => setForm((current: Record<string, any>) => ({ ...current, items: current.items.filter((_: LineItem, lineIndex: number) => lineIndex !== index) }))} className="mb-1 rounded-xl p-2.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600" aria-label="Supprimer la ligne"><X className="h-4 w-4" /></button></div><div className="mt-2 text-right text-xs text-slate-500">Sous-total : <strong className="text-slate-700">{formatCurrency(Number(line.quantity || 0) * Number(line.unitPrice || 0))}</strong></div></div>)}
              {lines.length === 0 ? <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-400">Aucune ligne. Cliquez sur « Ajouter une ligne ».</div> : null}
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
            <Field label="Notes / conditions"><Textarea value={form.notes ?? ""} onChange={(event) => updateForm("notes", event.target.value)} placeholder="Mentionnez une condition de paiement, une livraison…" /></Field>
            <div className="rounded-2xl bg-forest-50 p-4"><div className="space-y-2 text-xs"><div className="flex justify-between text-slate-500"><span>Sous-total</span><span>{formatCurrency(subtotal)}</span></div>{isInvoice ? <><div className="flex justify-between text-slate-500"><span>TVA ({taxRate} %)</span><span>{formatCurrency(tax)}</span></div><div className="my-2 border-t border-forest-200" /></> : null}<div className="flex items-center justify-between pt-1"><span className="font-bold text-forest-900">Total</span><span className="font-display text-lg font-extrabold text-forest-900">{formatCurrency(total)}</span></div></div></div>
          </div>
          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>Annuler</Button><Button type="submit" loading={saving}>{editing ? "Enregistrer les modifications" : `Créer ${singular}`}</Button></div>
        </form>
      </Modal>

      <Modal open={Boolean(deleteTarget)} onClose={() => { if (!deleting) setDeleteTarget(null); }} title="Confirmer la suppression" description="Cette action est définitive." size="sm"><div className="rounded-xl bg-red-50 p-4 text-sm leading-6 text-slate-600">Supprimer <strong className="text-slate-800">{deleteTarget?.number}</strong> ? Les lignes et le total associés seront également supprimés.</div><div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>Annuler</Button><Button variant="danger" onClick={confirmDelete} loading={deleting}><Trash2 className="h-4 w-4" />Supprimer</Button></div></Modal>
    </>
  );
}
