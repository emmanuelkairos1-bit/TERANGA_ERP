"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "./supabase";
import { freshDemoData } from "./demo-data";
import type { EntityItem, EntityName, ERPData } from "./types";

const STORAGE_KEY = "teranga-erp-demo-v1";
const REQUIRE_AUTH = process.env.NEXT_PUBLIC_REQUIRE_AUTH === "true";

type DbRow = Record<string, unknown>;
type FieldMap = Record<string, string>;

const entityFields: Record<EntityName, { table: string; fields: FieldMap }> = {
  clients: {
    table: "clients",
    fields: { name: "name", contact: "contact", email: "email", phone: "phone", company: "company", address: "address" },
  },
  suppliers: {
    table: "suppliers",
    fields: { name: "name", contact: "contact", email: "email", phone: "phone", company: "company", address: "address" },
  },
  products: {
    table: "products",
    fields: { sku: "sku", name: "name", category: "category", price: "price", cost: "cost", quantity: "quantity", minStock: "min_stock" },
  },
  employees: {
    table: "employees",
    fields: { name: "name", role: "role", department: "department", salary: "salary", phone: "phone", email: "email", status: "status", hireDate: "hire_date" },
  },
  invoices: {
    table: "invoices",
    fields: { number: "number", clientId: "client_id", clientName: "client_name", issueDate: "issue_date", dueDate: "due_date", status: "status", items: "items", subtotal: "subtotal", taxRate: "tax_rate", tax: "tax", total: "total", notes: "notes" },
  },
  purchases: {
    table: "purchases",
    fields: { number: "number", supplierId: "supplier_id", supplierName: "supplier_name", orderDate: "order_date", expectedDate: "expected_date", status: "status", items: "items", total: "total", notes: "notes" },
  },
  expenses: {
    table: "expenses",
    fields: { category: "category", description: "description", amount: "amount", expenseDate: "expense_date", supplier: "supplier", status: "status" },
  },
};

const entityNames = Object.keys(entityFields) as EntityName[];

const emptyERPData = (): ERPData => ({
  clients: [],
  suppliers: [],
  products: [],
  employees: [],
  invoices: [],
  purchases: [],
  expenses: [],
});

function fromRow<K extends EntityName>(key: K, row: DbRow): EntityItem<K> {
  const result: Record<string, unknown> = {
    id: String(row.id ?? ""),
    createdAt: String(row.created_at ?? ""),
  };
  for (const [field, column] of Object.entries(entityFields[key].fields)) {
    result[field] = row[column];
  }
  if (key === "invoices" || key === "purchases") {
    result.items = Array.isArray(row.items) ? row.items : [];
  }
  return result as EntityItem<K>;
}

function toRow<K extends EntityName>(key: K, item: EntityItem<K>): DbRow {
  const source = item as unknown as Record<string, unknown>;
  const row: DbRow = {};
  for (const [field, column] of Object.entries(entityFields[key].fields)) {
    if (source[field] !== undefined) row[column] = source[field];
  }
  return row;
}

function makeId(key: EntityName) {
  const value = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${key}-${value}`;
}

function getItemId(item: unknown) {
  return (item as { id: string }).id;
}

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error && "message" in error) return String(error.message);
  return "Une erreur technique est survenue.";
}

interface Notice {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface ERPContextValue {
  data: ERPData;
  mode: "demo" | "cloud" | "auth";
  user: User | null;
  loading: boolean;
  configured: boolean;
  notices: Notice[];
  addItem: <K extends EntityName>(key: K, item: EntityItem<K>) => Promise<void>;
  updateItem: <K extends EntityName>(key: K, item: EntityItem<K>) => Promise<void>;
  deleteItem: (key: EntityName, id: string) => Promise<void>;
  resetDemo: () => void;
  notify: (message: string, type?: Notice["type"]) => void;
  dismissNotice: (id: number) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<"session" | "confirmation">;
  signOut: () => Promise<void>;
}

const ERPContext = createContext<ERPContextValue | null>(null);

export function ERPProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ERPData>(() => freshDemoData());
  const [mode, setMode] = useState<"demo" | "cloud" | "auth">(REQUIRE_AUTH ? "auth" : "demo");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const hydrated = useRef(false);
  const [notices, setNotices] = useState<Notice[]>([]);

  const notify = useCallback((message: string, type: Notice["type"] = "success") => {
    const id = Date.now() + Math.random();
    setNotices((current) => [...current.slice(-2), { id, message, type }]);
    window.setTimeout(() => setNotices((current) => current.filter((notice) => notice.id !== id)), 4500);
  }, []);

  const dismissNotice = useCallback((id: number) => {
    setNotices((current) => current.filter((notice) => notice.id !== id));
  }, []);

  const loadDemo = useCallback(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      setData(stored ? JSON.parse(stored) as ERPData : freshDemoData());
    } catch {
      setData(freshDemoData());
    }
    setMode(REQUIRE_AUTH ? "auth" : "demo");
    setUser(null);
  }, []);

  const loadCloud = useCallback(async (sessionUser: User) => {
    const client = supabase;
    if (!client) return;
    const entries = await Promise.all(entityNames.map(async (key) => {
      const { data: rows, error } = await client
        .from(entityFields[key].table)
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return [key, (rows ?? []).map((row) => fromRow(key, row as DbRow))] as const;
    }));
    const next = Object.fromEntries(entries) as unknown as ERPData;
    setData(next);
    setUser(sessionUser);
    setMode("cloud");
  }, []);

  const applySession = useCallback(async (session: Session | null) => {
    if (session?.user) {
      try {
        await loadCloud(session.user);
      } catch (error) {
        // Never present demonstration rows as if they were cloud data.
        setData(emptyERPData());
        setUser(session.user);
        setMode("cloud");
        notify(`Connexion Supabase : ${errorMessage(error)}`, "error");
      }
    } else {
      loadDemo();
    }
  }, [loadCloud, loadDemo, notify]);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      const client = supabase;
      if (!client) {
        loadDemo();
        if (active) setLoading(false);
        return;
      }
      try {
        const { data: sessionData } = await client.auth.getSession();
        if (active) await applySession(sessionData.session);
      } catch (error) {
        if (active) {
          loadDemo();
          notify(`Supabase indisponible : ${errorMessage(error)}`, "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void initialize();

    const subscription = supabase?.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => {
        if (active) void applySession(session);
      }, 0);
    }).data.subscription;

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [applySession, loadDemo, notify]);

  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      return;
    }
    if (mode === "demo") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // The app remains usable when storage is unavailable (private mode/quota).
      }
    }
  }, [data, mode]);

  const addItem = useCallback(async <K extends EntityName>(key: K, item: EntityItem<K>) => {
    const source = item as unknown as { id?: string; createdAt?: string };
    const id = source.id || makeId(key);
    const withId = Object.assign({}, item, { id, createdAt: source.createdAt || new Date().toISOString() }) as EntityItem<K>;
    if (mode === "cloud" && supabase && user) {
      try {
        const { data: row, error } = await supabase
          .from(entityFields[key].table)
          .insert(toRow(key, withId))
          .select()
          .single();
        if (error) throw error;
        const saved = fromRow(key, row as DbRow);
        setData((current) => ({ ...current, [key]: [saved, ...current[key]] }));
      } catch (error) {
        notify(errorMessage(error), "error");
        throw error;
      }
      return;
    }
    setData((current) => ({ ...current, [key]: [withId, ...current[key]] }));
  }, [mode, notify, user]);

  const updateItem = useCallback(async <K extends EntityName>(key: K, item: EntityItem<K>) => {
    const id = getItemId(item);
    if (mode === "cloud" && supabase && user) {
      try {
        const { data: row, error } = await supabase
          .from(entityFields[key].table)
          .update(toRow(key, item))
          .eq("id", id)
          .select()
          .single();
        if (error) throw error;
        const saved = fromRow(key, row as DbRow);
        setData((current) => ({ ...current, [key]: current[key].map((currentItem) => getItemId(currentItem) === id ? saved : currentItem) }));
      } catch (error) {
        notify(errorMessage(error), "error");
        throw error;
      }
      return;
    }
    setData((current) => ({ ...current, [key]: current[key].map((currentItem) => getItemId(currentItem) === id ? item : currentItem) }));
  }, [mode, notify, user]);

  const deleteItem = useCallback(async (key: EntityName, id: string) => {
    if (mode === "cloud" && supabase && user) {
      try {
        const { error } = await supabase.from(entityFields[key].table).delete().eq("id", id);
        if (error) throw error;
      } catch (error) {
        notify(errorMessage(error), "error");
        throw error;
      }
    }
    setData((current) => ({ ...current, [key]: current[key].filter((item) => item.id !== id) }));
  }, [mode, notify, user]);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Reset still works for the current session when storage is blocked.
    }
    setData(freshDemoData());
    setMode(REQUIRE_AUTH ? "auth" : "demo");
    setUser(null);
    notify("Les données de démonstration ont été restaurées.", "info");
  }, [notify]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error("Supabase n’est pas configuré.");
    const { data: result, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      notify(error.message, "error");
      throw error;
    }
    await applySession(result.session);
  }, [applySession, notify]);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    if (!supabase) throw new Error("Supabase n’est pas configuré.");
    const { data: result, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) {
      notify(error.message, "error");
      throw error;
    }
    if (result.session) {
      await applySession(result.session);
      return "session";
    }
    notify("Votre compte a été créé. Vérifiez votre e-mail pour le confirmer.", "info");
    return "confirmation";
  }, [applySession, notify]);

  const signOut = useCallback(async () => {
    try {
      if (supabase) await supabase.auth.signOut();
    } catch (error) {
      notify(`Déconnexion Supabase : ${errorMessage(error)}`, "error");
    } finally {
      loadDemo();
      notify("Vous êtes déconnecté.", "info");
    }
  }, [loadDemo, notify]);

  const value = useMemo<ERPContextValue>(() => ({
    data,
    mode,
    user,
    loading,
    configured: isSupabaseConfigured,
    notices,
    addItem,
    updateItem,
    deleteItem,
    resetDemo,
    notify,
    dismissNotice,
    signIn,
    signUp,
    signOut,
  }), [data, mode, user, loading, notices, addItem, updateItem, deleteItem, resetDemo, notify, dismissNotice, signIn, signUp, signOut]);

  return <ERPContext.Provider value={value}>{children}</ERPContext.Provider>;
}

export function useERP() {
  const context = useContext(ERPContext);
  if (!context) throw new Error("useERP doit être utilisé dans ERPProvider");
  return context;
}
