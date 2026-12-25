import { Package, ReceiptText, Truck, UserRound, Users } from "lucide-react";
import type { CrudConfig } from "@/components/crud-module";
import { Avatar, Badge, statusTone } from "@/components/ui";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

const blank = () => ({ id: "", createdAt: new Date().toISOString() });
const numberValue = (value: unknown) => Number(value || 0);

function contactConfig(key: "clients" | "suppliers", title: string, singular: string, description: string, icon: typeof Users): CrudConfig {
  return {
    key,
    title,
    singular,
    description,
    icon,
    searchPlaceholder: key === "clients" ? "Rechercher un client, une société…" : "Rechercher un fournisseur…",
    columns: [
      { label: key === "clients" ? "Client" : "Fournisseur", render: (item) => <div className="flex items-center gap-3"><Avatar name={item.name} /><div><p className="font-semibold text-slate-800">{item.name}</p><p className="mt-0.5 text-xs text-slate-400">{item.company || "Particulier"}</p></div></div> },
      { label: "Contact", render: (item) => <div><p className="font-medium text-slate-700">{item.contact || "—"}</p><p className="mt-0.5 text-xs text-slate-400">{item.email || "Aucun email"}</p></div> },
      { label: "Téléphone", render: (item) => <span className="whitespace-nowrap">{item.phone || "—"}</span> },
      { label: "Localisation", render: (item) => <span className="block max-w-[220px] truncate" title={item.address}>{item.address || "—"}</span> },
    ],
    fields: [
      { name: "name", label: key === "clients" ? "Nom du client" : "Nom du fournisseur", required: true, placeholder: key === "clients" ? "Ex. Awa Ndiaye" : "Ex. Société Africaine" },
      { name: "company", label: "Société", placeholder: "Nom de l’entreprise" },
      { name: "contact", label: "Personne de contact", placeholder: "Prénom et nom" },
      { name: "email", label: "Email", type: "email", placeholder: "contact@exemple.sn" },
      { name: "phone", label: "Téléphone", type: "tel", placeholder: "+221 77 000 00 00" },
      { name: "address", label: "Adresse", type: "textarea", placeholder: "Quartier, ville", fullWidth: true },
    ],
    initialItem: blank,
    summary: (items) => [
      { label: key === "clients" ? "Total clients" : "Total fournisseurs", value: formatNumber(items.length), tone: "bg-forest-500" },
      { label: "Sociétés", value: formatNumber(items.filter((item) => item.company).length), tone: "bg-blue-500" },
      { label: "Avec contact", value: formatNumber(items.filter((item) => item.contact).length), tone: "bg-amber-500" },
    ],
    exportRows: (items) => items.map((item) => ({ Nom: item.name, Société: item.company, Contact: item.contact, Email: item.email, Téléphone: item.phone, Adresse: item.address })),
  };
}

export const clientsConfig: CrudConfig = contactConfig("clients", "Clients", "client", "Gérez votre carnet d’adresses et suivez vos relations clients.", Users);
export const suppliersConfig: CrudConfig = contactConfig("suppliers", "Fournisseurs", "fournisseur", "Centralisez les coordonnées de vos partenaires et fournisseurs.", Truck);

export const productsConfig: CrudConfig = {
  key: "products",
  title: "Produits & stock",
  singular: "produit",
  description: "Pilotez votre catalogue, vos prix et votre niveau de stock en temps réel.",
  icon: Package,
  searchPlaceholder: "Rechercher par nom, référence ou catégorie…",
  columns: [
    { label: "Produit", render: (item) => <div><p className="font-semibold text-slate-800">{item.name}</p><p className="mt-0.5 text-xs font-medium text-slate-400">{item.sku}</p></div> },
    { label: "Catégorie", render: (item) => <Badge tone="slate">{item.category}</Badge> },
    { label: "Prix de vente", render: (item) => <span className="font-semibold text-forest-800">{formatCurrency(item.price)}</span> },
    { label: "Coût", render: (item) => formatCurrency(item.cost) },
    { label: "Stock", render: (item) => <div className="flex items-center gap-2"><span className={`font-bold ${item.quantity <= item.minStock ? "text-amber-600" : "text-slate-700"}`}>{formatNumber(item.quantity)}</span><span className="text-xs text-slate-400">/ min. {item.minStock}</span>{item.quantity <= item.minStock ? <Badge tone="amber">À réapprovisionner</Badge> : null}</div> },
  ],
  fields: [
    { name: "sku", label: "Référence (SKU)", required: true, placeholder: "Ex. INF-001" },
    { name: "name", label: "Nom du produit", required: true, placeholder: "Ex. Ordinateur portable" },
    { name: "category", label: "Catégorie", type: "select", required: true, options: ["Informatique", "Fournitures", "Énergie", "Logistique", "Agro", "Mobilier", "Services", "Autre"] },
    { name: "price", label: "Prix de vente (FCFA)", type: "number", required: true, min: 0, step: 100, placeholder: "0" },
    { name: "cost", label: "Coût d’achat (FCFA)", type: "number", min: 0, step: 100, placeholder: "0" },
    { name: "quantity", label: "Quantité en stock", type: "number", required: true, min: 0, step: 1, placeholder: "0" },
    { name: "minStock", label: "Seuil d’alerte", type: "number", required: true, min: 0, step: 1, placeholder: "0", hint: "Une alerte apparaît lorsque le stock atteint ce seuil." },
  ],
  initialItem: () => ({ ...blank(), sku: "", name: "", category: "Informatique", price: 0, cost: 0, quantity: 0, minStock: 5 }),
  transform: (item) => ({ ...item, price: numberValue(item.price), cost: numberValue(item.cost), quantity: numberValue(item.quantity), minStock: numberValue(item.minStock) }),
  validate: (item) => numberValue(item.price) < 0 || numberValue(item.cost) < 0 || numberValue(item.quantity) < 0 || numberValue(item.minStock) < 0 ? "Les montants et les quantités doivent être positifs." : null,
  filter: { field: "category", label: "Filtrer par catégorie", allLabel: "Toutes les catégories", options: ["Informatique", "Fournitures", "Énergie", "Logistique", "Agro", "Mobilier", "Services", "Autre"] },
  summary: (items) => [
    { label: "Références", value: formatNumber(items.length), tone: "bg-forest-500" },
    { label: "Unités en stock", value: formatNumber(items.reduce((sum, item) => sum + numberValue(item.quantity), 0)), tone: "bg-blue-500" },
    { label: "Alertes stock", value: formatNumber(items.filter((item) => item.quantity <= item.minStock).length), tone: "bg-amber-500" },
    { label: "Valeur du stock", value: formatCurrency(items.reduce((sum, item) => sum + numberValue(item.quantity) * numberValue(item.cost), 0), true), tone: "bg-emerald-500" },
  ],
  exportRows: (items) => items.map((item) => ({ Référence: item.sku, Produit: item.name, Catégorie: item.category, "Prix vente": item.price, "Coût achat": item.cost, Stock: item.quantity, "Seuil minimum": item.minStock })),
};

export const employeesConfig: CrudConfig = {
  key: "employees",
  title: "Employés",
  singular: "employé",
  newLabel: "Nouvel employé",
  description: "Organisez votre équipe, vos postes, vos contrats et votre masse salariale.",
  icon: UserRound,
  searchPlaceholder: "Rechercher un collaborateur, un poste…",
  columns: [
    { label: "Collaborateur", render: (item) => <div className="flex items-center gap-3"><Avatar name={item.name} /><div><p className="font-semibold text-slate-800">{item.name}</p><p className="mt-0.5 text-xs text-slate-400">{item.email}</p></div></div> },
    { label: "Poste", render: (item) => <div><p className="font-medium text-slate-700">{item.role}</p><p className="mt-0.5 text-xs text-slate-400">{item.department}</p></div> },
    { label: "Salaire mensuel", render: (item) => <span className="font-semibold text-forest-800">{formatCurrency(item.salary)}</span> },
    { label: "Date d’embauche", render: (item) => formatDate(item.hireDate) },
    { label: "Statut", render: (item) => <Badge tone={statusTone(item.status)}>{item.status}</Badge> },
  ],
  fields: [
    { name: "name", label: "Nom complet", required: true, placeholder: "Prénom et nom" },
    { name: "role", label: "Poste", required: true, placeholder: "Ex. Responsable commercial" },
    { name: "department", label: "Département", type: "select", required: true, options: ["Direction", "Commercial", "Finance", "Opérations", "RH", "Logistique", "Administration", "Autre"] },
    { name: "salary", label: "Salaire mensuel (FCFA)", type: "number", required: true, min: 0, step: 1000 },
    { name: "phone", label: "Téléphone", type: "tel", placeholder: "+221 77 000 00 00" },
    { name: "email", label: "Email professionnel", type: "email", placeholder: "prenom@teranga.sn" },
    { name: "status", label: "Statut", type: "select", required: true, options: ["actif", "congé", "inactif"] },
    { name: "hireDate", label: "Date d’embauche", type: "date", required: true },
  ],
  initialItem: () => ({ ...blank(), name: "", role: "", department: "Administration", salary: 0, phone: "", email: "", status: "actif", hireDate: new Date().toISOString().slice(0, 10) }),
  transform: (item) => ({ ...item, salary: numberValue(item.salary) }),
  filter: { field: "status", label: "Filtrer par statut", options: ["actif", "congé", "inactif"] },
  summary: (items) => [
    { label: "Collaborateurs", value: formatNumber(items.length), tone: "bg-forest-500" },
    { label: "Actifs", value: formatNumber(items.filter((item) => item.status === "actif").length), tone: "bg-emerald-500" },
    { label: "Masse salariale", value: formatCurrency(items.reduce((sum, item) => sum + numberValue(item.salary), 0), true), tone: "bg-blue-500" },
    { label: "En congé", value: formatNumber(items.filter((item) => item.status === "congé").length), tone: "bg-amber-500" },
  ],
  exportRows: (items) => items.map((item) => ({ Nom: item.name, Poste: item.role, Département: item.department, Salaire: item.salary, Statut: item.status, Embauche: item.hireDate, Téléphone: item.phone, Email: item.email })),
};

export const expensesConfig: CrudConfig = {
  key: "expenses",
  title: "Dépenses",
  singular: "dépense",
  newLabel: "Nouvelle dépense",
  description: "Suivez vos charges, vos paiements et la santé de votre trésorerie.",
  icon: ReceiptText,
  searchPlaceholder: "Rechercher une dépense, un fournisseur…",
  columns: [
    { label: "Dépense", render: (item) => <div><p className="font-semibold text-slate-800">{item.description}</p><p className="mt-0.5 text-xs text-slate-400">{item.category}</p></div> },
    { label: "Fournisseur", render: (item) => item.supplier || "—" },
    { label: "Date", render: (item) => formatDate(item.expenseDate) },
    { label: "Montant", render: (item) => <span className="font-semibold text-red-700">− {formatCurrency(item.amount)}</span> },
    { label: "Statut", render: (item) => <Badge tone={statusTone(item.status)}>{item.status}</Badge> },
  ],
  fields: [
    { name: "description", label: "Libellé", required: true, placeholder: "Ex. Loyer des bureaux", fullWidth: true },
    { name: "category", label: "Catégorie", type: "select", required: true, options: ["Salaires", "Loyer", "Marketing", "Transport", "Fournitures", "Services", "Formation", "Entretien", "Impôts", "Autre"] },
    { name: "amount", label: "Montant (FCFA)", type: "number", required: true, min: 0, step: 100 },
    { name: "expenseDate", label: "Date", type: "date", required: true },
    { name: "supplier", label: "Fournisseur / payeur", placeholder: "Ex. Bureau Plus" },
    { name: "status", label: "Statut du paiement", type: "select", required: true, options: ["payée", "à payer"] },
  ],
  initialItem: () => ({ ...blank(), category: "Services", description: "", amount: 0, expenseDate: new Date().toISOString().slice(0, 10), supplier: "", status: "à payer" }),
  transform: (item) => ({ ...item, amount: numberValue(item.amount) }),
  validate: (item) => numberValue(item.amount) <= 0 ? "Le montant de la dépense doit être supérieur à zéro." : null,
  filter: { field: "status", label: "Filtrer par statut", options: ["payée", "à payer"] },
  summary: (items) => [
    { label: "Total des dépenses", value: formatCurrency(items.reduce((sum, item) => sum + numberValue(item.amount), 0), true), tone: "bg-red-500" },
    { label: "Payées", value: formatCurrency(items.filter((item) => item.status === "payée").reduce((sum, item) => sum + numberValue(item.amount), 0), true), tone: "bg-emerald-500" },
    { label: "À payer", value: formatCurrency(items.filter((item) => item.status === "à payer").reduce((sum, item) => sum + numberValue(item.amount), 0), true), tone: "bg-amber-500" },
    { label: "Opérations", value: formatNumber(items.length), tone: "bg-blue-500" },
  ],
  exportRows: (items) => items.map((item) => ({ Libellé: item.description, Catégorie: item.category, Montant: item.amount, Date: item.expenseDate, Fournisseur: item.supplier, Statut: item.status })),
};
