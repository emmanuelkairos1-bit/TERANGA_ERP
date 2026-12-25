"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Download, Edit3, Plus, Trash2, X, type LucideIcon } from "lucide-react";
import { useERP } from "@/lib/store";
import { downloadCSV } from "@/lib/utils";
import type { EntityName } from "@/lib/types";
import { Button, Card, EmptyState, Field, Modal, PageHeader, SearchInput, SelectInput, Textarea, TextInput } from "@/components/ui";

export interface CrudField {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "select" | "textarea";
  required?: boolean;
  placeholder?: string;
  options?: Array<string | { value: string; label: string }>;
  min?: number;
  step?: number;
  fullWidth?: boolean;
  hint?: string;
}

export interface CrudConfig {
  key: EntityName;
  title: string;
  description: string;
  singular: string;
  newLabel?: string;
  icon: LucideIcon;
  searchPlaceholder: string;
  columns: Array<{ label: string; render: (item: any) => ReactNode; className?: string }>;
  fields: CrudField[];
  initialItem: (data: any) => Record<string, any>;
  transform?: (item: Record<string, any>) => Record<string, any>;
  validate?: (item: Record<string, any>) => string | null;
  filter?: { field: string; label: string; options: string[]; allLabel?: string };
  summary?: (items: any[]) => Array<{ label: string; value: string; tone?: string }>;
  exportRows?: (items: any[]) => Array<Record<string, string | number>>;
}

export function CrudModule({ config }: { config: CrudConfig }) {
  const { data, addItem, updateItem, deleteItem, notify } = useERP();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const handledQuery = useRef(false);
  const items = data[config.key] as any[];
  const Icon = config.icon;

  const openNew = () => {
    setEditing(null);
    setForm(config.initialItem(data));
    setModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({ ...item });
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
    // The query is intentionally read once when the module opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("fr");
    return items.filter((item) => {
      const matchesQuery = !term || JSON.stringify(item).toLocaleLowerCase("fr").includes(term);
      const matchesFilter = !config.filter || !filter || String(item[config.filter.field]) === filter;
      return matchesQuery && matchesFilter;
    });
  }, [items, query, filter, config.filter]);

  const summary = config.summary?.(items) ?? [];

  const updateField = (name: string, value: string) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const requiredMissing = config.fields.find((field) => field.required && !String(form[field.name] ?? "").trim());
    if (requiredMissing) {
      notify(`Le champ « ${requiredMissing.label} » est obligatoire.`, "error");
      return;
    }
    const customError = config.validate?.(form) ?? null;
    if (customError) {
      notify(customError, "error");
      return;
    }
    const payload = config.transform ? config.transform(form) : form;
    setSaving(true);
    try {
      if (editing) {
        await (updateItem as unknown as (key: EntityName, item: any) => Promise<void>)(config.key, { ...payload, id: editing.id, createdAt: editing.createdAt });
        notify(`${config.singular} mis à jour avec succès.`, "success");
      } else {
        await (addItem as unknown as (key: EntityName, item: any) => Promise<void>)(config.key, payload);
        notify(`${config.singular} ajouté avec succès.`, "success");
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
      await deleteItem(config.key, deleteTarget.id);
      notify(`${config.singular} supprimé.`, "success");
      setDeleteTarget(null);
    } catch {
      // The store displays the detailed error notification.
    } finally {
      setDeleting(false);
    }
  };

  const exportData = () => {
    const rows = config.exportRows?.(filtered) ?? filtered.map((item) => ({ ...item }));
    downloadCSV(`teranga-${config.key}-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    notify("Export CSV généré.", "success");
  };

  return (
    <>
      <PageHeader
        title={config.title}
        description={config.description}
        actions={<><Button variant="secondary" onClick={exportData} disabled={filtered.length === 0}><Download className="h-4 w-4" />Exporter</Button><Button onClick={openNew}><Plus className="h-4 w-4" />{config.newLabel ?? `Nouveau ${config.singular.toLowerCase()}`}</Button></>}
      />

      {summary.length ? <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{summary.map((item) => <Card key={item.label} className="flex items-center justify-between p-4"><div><p className="text-[11px] font-medium text-slate-400">{item.label}</p><p className="mt-1 font-display text-lg font-extrabold text-forest-950">{item.value}</p></div>{item.tone ? <span className={`h-2 w-2 rounded-full ${item.tone}`} /> : null}</Card>)}</div> : null}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder={config.searchPlaceholder} className="w-full sm:max-w-sm" />
          <div className="flex items-center gap-2">
            {config.filter ? <SelectInput value={filter} onChange={(event) => setFilter(event.target.value)} className="w-full sm:w-44" aria-label={config.filter.label}><option value="">{config.filter.allLabel ?? "Tous les statuts"}</option>{config.filter.options.map((option) => <option key={option} value={option}>{option}</option>)}</SelectInput> : null}
            <span className="whitespace-nowrap text-xs text-slate-400">{filtered.length} résultat{filtered.length > 1 ? "s" : ""}</span>
          </div>
        </div>
        {filtered.length === 0 ? <EmptyState icon={<Icon className="h-6 w-6" />} title={query || filter ? "Aucun résultat" : `Aucun ${config.singular.toLowerCase()} pour le moment`} description={query || filter ? "Essayez de modifier votre recherche ou vos filtres." : `Commencez par ajouter votre premier ${config.singular.toLowerCase()}.`} action={!query && !filter ? <Button onClick={openNew}><Plus className="h-4 w-4" />Ajouter</Button> : <Button variant="secondary" onClick={() => { setQuery(""); setFilter(""); }}><X className="h-4 w-4" />Réinitialiser</Button>} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead><tr className="table-head">{config.columns.map((column) => <th key={column.label} className={`px-5 py-3 ${column.className ?? ""}`}>{column.label}</th>)}<th className="px-5 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => <tr key={item.id} className="transition hover:bg-slate-50/70">{config.columns.map((column) => <td key={column.label} className={`table-cell ${column.className ?? ""}`}>{column.render(item)}</td>)}<td className="table-cell"><div className="flex justify-end gap-1"><button onClick={() => openEdit(item)} className="rounded-lg p-2 text-slate-400 transition hover:bg-forest-50 hover:text-forest-700" title="Modifier" aria-label={`Modifier ${config.singular}`}><Edit3 className="h-4 w-4" /></button><button onClick={() => setDeleteTarget(item)} className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600" title="Supprimer" aria-label={`Supprimer ${config.singular}`}><Trash2 className="h-4 w-4" /></button></div></td></tr>)}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => { if (!saving) setModalOpen(false); }} title={editing ? `Modifier ${config.singular.toLowerCase()}` : config.newLabel ?? `Nouveau ${config.singular.toLowerCase()}`} description={editing ? "Mettez à jour les informations ci-dessous." : `Renseignez les informations du ${config.singular.toLowerCase()}.`} size="lg">
        <form onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map((field) => {
              const id = `${config.key}-${field.name}`;
              const common = { id, name: field.name, value: form[field.name] ?? "", onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => updateField(field.name, event.target.value), required: field.required, placeholder: field.placeholder };
              return <Field key={field.name} label={`${field.label}${field.required ? " *" : ""}`} hint={field.hint} className={field.fullWidth || field.type === "textarea" ? "sm:col-span-2" : ""}>
                {field.type === "textarea" ? <Textarea {...common} /> : field.type === "select" ? <SelectInput {...common}>{field.options?.map((option) => { const value = typeof option === "string" ? option : option.value; const label = typeof option === "string" ? option : option.label; return <option key={value} value={value}>{label}</option>; })}</SelectInput> : <TextInput {...common} type={field.type ?? "text"} min={field.min} step={field.step} />}
              </Field>;
            })}
          </div>
          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>Annuler</Button><Button type="submit" loading={saving}>{editing ? "Enregistrer les modifications" : `Créer ${config.singular.toLowerCase()}`}</Button></div>
        </form>
      </Modal>

      <Modal open={Boolean(deleteTarget)} onClose={() => { if (!deleting) setDeleteTarget(null); }} title="Confirmer la suppression" description="Cette action est définitive." size="sm">
        <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600"><Trash2 className="h-4 w-4" /></span><p className="text-sm leading-6 text-slate-600">Vous êtes sur le point de supprimer <strong className="text-slate-800">{deleteTarget?.name || deleteTarget?.number || deleteTarget?.description || "cet élément"}</strong>. Cette action ne pourra pas être annulée.</p></div>
        <div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>Annuler</Button><Button variant="danger" onClick={confirmDelete} loading={deleting}><Trash2 className="h-4 w-4" />Supprimer</Button></div>
      </Modal>
    </>
  );
}
