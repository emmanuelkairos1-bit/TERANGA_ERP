import type { ERPData } from "./types";

const createdAt = "2026-01-05T09:00:00.000Z";

export const demoData: ERPData = {
  clients: [
    { id: "client-1", name: "Awa Ndiaye", contact: "Awa Ndiaye", email: "awa.ndiaye@exemple.sn", phone: "+221 77 123 45 67", company: "Ndiaye Conseil", address: "Almadies, Dakar", createdAt },
    { id: "client-2", name: "Moussa Diallo", contact: "Moussa Diallo", email: "m.diallo@sahel-build.sn", phone: "+221 78 234 56 78", company: "Sahel Bâtiment", address: "Point E, Dakar", createdAt },
    { id: "client-3", name: "Fatou Sarr", contact: "Fatou Sarr", email: "fatou@sarr-commerce.sn", phone: "+221 76 345 67 89", company: "Sarr Commerce", address: "Médina, Dakar", createdAt },
    { id: "client-4", name: "Ibrahima Fall", contact: "Ibrahima Fall", email: "ibrahima@atlas-logistique.sn", phone: "+221 70 456 78 90", company: "Atlas Logistique", address: "Zone industrielle, Thiès", createdAt },
    { id: "client-5", name: "Aïssatou Ba", contact: "Aïssatou Ba", email: "aissa.ba@horizons.sn", phone: "+221 77 567 89 01", company: "Horizons Formation", address: "Ouakam, Dakar", createdAt },
    { id: "client-6", name: "Cheikh Touré", contact: "Cheikh Touré", email: "cheikh@toure-agro.sn", phone: "+221 78 678 90 12", company: "Touré Agro", address: "Kaolack", createdAt },
    { id: "client-7", name: "Marième Cissé", contact: "Marième Cissé", email: "marieme@casa-club.sn", phone: "+221 76 789 01 23", company: "Casa Club", address: "Ngor, Dakar", createdAt },
    { id: "client-8", name: "Ousmane Sow", contact: "Ousmane Sow", email: "ousmane@sow-transports.sn", phone: "+221 70 890 12 34", company: "Sow Transports", address: "Rufisque", createdAt },
  ],
  suppliers: [
    { id: "supplier-1", name: "Société Africaine de distribution", contact: "Pape Gaye", email: "pape@sadDistribution.sn", phone: "+221 33 821 10 20", company: "SAD Distribution", address: "Route de Rufisque, Dakar", createdAt },
    { id: "supplier-2", name: "BâtiPro Sénégal", contact: "Aminata Diop", email: "contact@batiPro.sn", phone: "+221 33 839 44 55", company: "BâtiPro Sénégal", address: "Diamniadio", createdAt },
    { id: "supplier-3", name: "Énergie & Services", contact: "Ibrahima Niang", email: "service@energie-services.sn", phone: "+221 77 111 22 33", company: "Énergie & Services", address: "pikine, Dakar", createdAt },
    { id: "supplier-4", name: "AfriLog Transport", contact: "Sidy Kamara", email: "ops@afrilog.sn", phone: "+221 78 333 44 55", company: "AfriLog Transport", address: "Thiès", createdAt },
    { id: "supplier-5", name: "Bureau Plus", contact: "Ndeye Mbaye", email: "ndeye@bureauplus.sn", phone: "+221 33 822 66 77", company: "Bureau Plus", address: "Plateau, Dakar", createdAt },
    { id: "supplier-6", name: "Agro Fourniture", contact: "Mamadou Sylla", email: "mamadou@agro-fourniture.sn", phone: "+221 76 555 44 33", company: "Agro Fourniture", address: "Kaolack", createdAt },
  ],
  products: [
    { id: "product-1", sku: "INF-001", name: "Ordinateur portable ProBook", category: "Informatique", price: 485000, cost: 390000, quantity: 12, minStock: 4, createdAt },
    { id: "product-2", sku: "INF-002", name: "Écran 24 pouces Full HD", category: "Informatique", price: 145000, cost: 110000, quantity: 8, minStock: 5, createdAt },
    { id: "product-3", sku: "BUR-001", name: "Lot de fournitures de bureau", category: "Fournitures", price: 18500, cost: 12000, quantity: 42, minStock: 15, createdAt },
    { id: "product-4", sku: "ENE-001", name: "Groupe électrogène 5 kVA", category: "Énergie", price: 385000, cost: 310000, quantity: 3, minStock: 2, createdAt },
    { id: "product-5", sku: "ENE-002", name: "Kit solaire domestique", category: "Énergie", price: 265000, cost: 210000, quantity: 5, minStock: 3, createdAt },
    { id: "product-6", sku: "LOG-001", name: "Palette de produits d’entretien", category: "Logistique", price: 92000, cost: 70000, quantity: 18, minStock: 8, createdAt },
    { id: "product-7", sku: "AGR-001", name: "Sac d’engrais 50 kg", category: "Agro", price: 32000, cost: 24000, quantity: 6, minStock: 10, createdAt },
    { id: "product-8", sku: "INF-003", name: "Imprimante laser couleur", category: "Informatique", price: 215000, cost: 175000, quantity: 4, minStock: 3, createdAt },
    { id: "product-9", sku: "BUR-002", name: "Chaise de bureau ergonomique", category: "Mobilier", price: 78000, cost: 58000, quantity: 14, minStock: 6, createdAt },
    { id: "product-10", sku: "LOG-002", name: "Carton d’emballage renforcé", category: "Logistique", price: 2500, cost: 1600, quantity: 120, minStock: 40, createdAt },
  ],
  employees: [
    { id: "employee-1", name: "Aminata Diop", role: "Directrice générale", department: "Direction", salary: 850000, phone: "+221 77 100 20 30", email: "aminata@teranga.sn", status: "actif", hireDate: "2022-03-01", createdAt },
    { id: "employee-2", name: "Pape Gaye", role: "Responsable commercial", department: "Commercial", salary: 620000, phone: "+221 78 100 20 31", email: "pape@teranga.sn", status: "actif", hireDate: "2023-06-15", createdAt },
    { id: "employee-3", name: "Fatou Sarr", role: "Comptable", department: "Finance", salary: 540000, phone: "+221 76 100 20 32", email: "fatou@teranga.sn", status: "actif", hireDate: "2023-09-01", createdAt },
    { id: "employee-4", name: "Ibrahima Fall", role: "Technicien informatique", department: "Opérations", salary: 480000, phone: "+221 70 100 20 33", email: "ibrahima@teranga.sn", status: "actif", hireDate: "2024-01-10", createdAt },
    { id: "employee-5", name: "Marième Cissé", role: "Chargée de recrutement", department: "RH", salary: 450000, phone: "+221 77 100 20 34", email: "marieme@teranga.sn", status: "congé", hireDate: "2024-04-01", createdAt },
    { id: "employee-6", name: "Moussa Diallo", role: "Responsable logistique", department: "Logistique", salary: 510000, phone: "+221 78 100 20 35", email: "moussa@teranga.sn", status: "actif", hireDate: "2024-08-20", createdAt },
    { id: "employee-7", name: "Aïssatou Ba", role: "Assistante administrative", department: "Administration", salary: 390000, phone: "+221 76 100 20 36", email: "aissatou@teranga.sn", status: "actif", hireDate: "2025-02-05", createdAt },
    { id: "employee-8", name: "Ousmane Sow", role: "Livreur", department: "Logistique", salary: 320000, phone: "+221 70 100 20 37", email: "ousmane@teranga.sn", status: "inactif", hireDate: "2025-05-12", createdAt },
  ],
  invoices: [
    { id: "invoice-1", number: "FAC-2026-0148", clientId: "client-1", clientName: "Ndiaye Conseil", issueDate: "2026-12-18", dueDate: "2027-01-17", status: "payée", items: [{ id: "line-1", productId: "product-1", description: "Ordinateur portable ProBook × 4", quantity: 4, unitPrice: 485000 }, { id: "line-2", productId: "product-2", description: "Écran 24 pouces Full HD × 4", quantity: 4, unitPrice: 145000 }], subtotal: 2520000, taxRate: 18, tax: 453600, total: 2973600, notes: "Livraison et installation comprises.", createdAt },
    { id: "invoice-2", number: "FAC-2026-0147", clientId: "client-2", clientName: "Sahel Bâtiment", issueDate: "2026-12-12", dueDate: "2027-01-11", status: "en attente", items: [{ id: "line-3", description: "Fourniture de matériel de chantier", quantity: 1, unitPrice: 1850000 }], subtotal: 1850000, taxRate: 18, tax: 333000, total: 2183000, notes: "Acompte de 30 % à la commande.", createdAt },
    { id: "invoice-3", number: "FAC-2026-0146", clientId: "client-3", clientName: "Sarr Commerce", issueDate: "2026-12-05", dueDate: "2026-12-20", status: "en retard", items: [{ id: "line-4", productId: "product-3", description: "Lot de fournitures de bureau × 20", quantity: 20, unitPrice: 18500 }], subtotal: 370000, taxRate: 18, tax: 66600, total: 436600, notes: "", createdAt },
    { id: "invoice-4", number: "FAC-2026-0145", clientId: "client-4", clientName: "Atlas Logistique", issueDate: "2026-11-28", dueDate: "2026-12-28", status: "payée", items: [{ id: "line-5", productId: "product-6", description: "Palette de produits d’entretien × 12", quantity: 12, unitPrice: 92000 }], subtotal: 1104000, taxRate: 18, tax: 198720, total: 1302720, notes: "", createdAt },
    { id: "invoice-5", number: "FAC-2026-0144", clientId: "client-5", clientName: "Horizons Formation", issueDate: "2026-11-20", dueDate: "2026-12-20", status: "payée", items: [{ id: "line-6", description: "Session de formation digitale — 2 sessions", quantity: 2, unitPrice: 350000 }], subtotal: 700000, taxRate: 18, tax: 126000, total: 826000, notes: "Formation à distance.", createdAt },
    { id: "invoice-6", number: "FAC-2026-0143", clientId: "client-6", clientName: "Touré Agro", issueDate: "2026-11-12", dueDate: "2026-12-12", status: "en retard", items: [{ id: "line-7", productId: "product-7", description: "Sac d’engrais 50 kg × 30", quantity: 30, unitPrice: 32000 }], subtotal: 960000, taxRate: 18, tax: 172800, total: 1132800, notes: "", createdAt },
    { id: "invoice-7", number: "FAC-2026-0142", clientId: "client-7", clientName: "Casa Club", issueDate: "2026-10-22", dueDate: "2026-11-21", status: "payée", items: [{ id: "line-8", productId: "product-5", description: "Kit solaire domestique × 3", quantity: 3, unitPrice: 265000 }], subtotal: 795000, taxRate: 18, tax: 143100, total: 938100, notes: "", createdAt },
    { id: "invoice-8", number: "FAC-2026-0141", clientId: "client-8", clientName: "Sow Transports", issueDate: "2026-09-15", dueDate: "2026-10-15", status: "payée", items: [{ id: "line-9", description: "Prestation de transport régional", quantity: 1, unitPrice: 640000 }], subtotal: 640000, taxRate: 18, tax: 115200, total: 755200, notes: "", createdAt },
    { id: "invoice-9", number: "FAC-2026-0149", clientId: "client-5", clientName: "Horizons Formation", issueDate: "2026-12-22", dueDate: "2027-01-21", status: "brouillon", items: [{ id: "line-10", description: "Accompagnement Digital — forfait", quantity: 1, unitPrice: 450000 }], subtotal: 450000, taxRate: 18, tax: 81000, total: 531000, notes: "À valider avec le client.", createdAt },
  ],
  purchases: [
    { id: "purchase-1", number: "CMD-2026-0086", supplierId: "supplier-1", supplierName: "SAD Distribution", orderDate: "2026-12-20", expectedDate: "2026-12-28", status: "en cours", items: [{ id: "pline-1", productId: "product-1", description: "Ordinateur portable ProBook × 6", quantity: 6, unitPrice: 390000 }], total: 2340000, notes: "Réception progressive.", createdAt },
    { id: "purchase-2", number: "CMD-2026-0085", supplierId: "supplier-2", supplierName: "BâtiPro Sénégal", orderDate: "2026-12-15", expectedDate: "2026-12-22", status: "reçu", items: [{ id: "pline-2", description: "Matériaux de construction", quantity: 1, unitPrice: 1250000 }], total: 1250000, notes: "", createdAt },
    { id: "purchase-3", number: "CMD-2026-0084", supplierId: "supplier-3", supplierName: "Énergie & Services", orderDate: "2026-12-10", expectedDate: "2026-12-18", status: "reçu", items: [{ id: "pline-3", productId: "product-4", description: "Groupe électrogène 5 kVA × 2", quantity: 2, unitPrice: 310000 }], total: 620000, notes: "", createdAt },
    { id: "purchase-4", number: "CMD-2026-0083", supplierId: "supplier-4", supplierName: "AfriLog Transport", orderDate: "2026-12-02", expectedDate: "2026-12-09", status: "reçu", items: [{ id: "pline-4", description: "Transport et livraison régionale", quantity: 1, unitPrice: 280000 }], total: 280000, notes: "", createdAt },
    { id: "purchase-5", number: "CMD-2026-0087", supplierId: "supplier-5", supplierName: "Bureau Plus", orderDate: "2026-12-23", expectedDate: "2027-01-05", status: "brouillon", items: [{ id: "pline-5", productId: "product-9", description: "Chaise de bureau ergonomique × 5", quantity: 5, unitPrice: 58000 }], total: 290000, notes: "", createdAt },
    { id: "purchase-6", number: "CMD-2026-0082", supplierId: "supplier-6", supplierName: "Agro Fourniture", orderDate: "2026-11-18", expectedDate: "2026-11-25", status: "reçu", items: [{ id: "pline-6", productId: "product-7", description: "Sac d’engrais 50 kg × 20", quantity: 20, unitPrice: 24000 }], total: 480000, notes: "", createdAt },
  ],
  expenses: [
    { id: "expense-1", category: "Salaires", description: "Paie du personnel — décembre", amount: 3570000, expenseDate: "2026-12-20", supplier: "Interne", status: "payée", createdAt },
    { id: "expense-2", category: "Loyer", description: "Loyer des bureaux", amount: 450000, expenseDate: "2026-12-01", supplier: "Immeuble Teranga", status: "payée", createdAt },
    { id: "expense-3", category: "Marketing", description: "Campagne digitale Dakar", amount: 185000, expenseDate: "2026-12-15", supplier: "Digital Wave", status: "payée", createdAt },
    { id: "expense-4", category: "Transport", description: "Carburant et livraisons", amount: 120000, expenseDate: "2026-12-18", supplier: "AfriLog Transport", status: "à payer", createdAt },
    { id: "expense-5", category: "Fournitures", description: "Papeterie et consommables", amount: 65000, expenseDate: "2026-12-08", supplier: "Bureau Plus", status: "payée", createdAt },
    { id: "expense-6", category: "Services", description: "Internet professionnel", amount: 85000, expenseDate: "2026-12-05", supplier: "Sonatel", status: "payée", createdAt },
    { id: "expense-7", category: "Formation", description: "Formation gestion de stock", amount: 150000, expenseDate: "2026-11-25", supplier: "Institut Horizons", status: "payée", createdAt },
    { id: "expense-8", category: "Entretien", description: "Maintenance groupe électrogène", amount: 95000, expenseDate: "2026-12-22", supplier: "Énergie & Services", status: "à payer", createdAt },
  ],
};

export function freshDemoData(): ERPData {
  return JSON.parse(JSON.stringify(demoData)) as ERPData;
}
