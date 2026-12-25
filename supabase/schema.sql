-- Teranga ERP — schéma initial PostgreSQL / Supabase
-- Chaque table est isolée par user_id et protégée par Row Level Security.

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  contact text not null default '',
  email text not null default '',
  phone text not null default '',
  company text not null default '',
  address text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  contact text not null default '',
  email text not null default '',
  phone text not null default '',
  company text not null default '',
  address text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sku text not null,
  name text not null,
  category text not null default 'Autre',
  price numeric(14, 2) not null default 0 check (price >= 0),
  cost numeric(14, 2) not null default 0 check (cost >= 0),
  quantity integer not null default 0 check (quantity >= 0),
  min_stock integer not null default 0 check (min_stock >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, sku)
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  role text not null,
  department text not null default 'Autre',
  salary numeric(14, 2) not null default 0 check (salary >= 0),
  phone text not null default '',
  email text not null default '',
  status text not null default 'actif' check (status in ('actif', 'congé', 'inactif')),
  hire_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  number text not null,
  client_id uuid references public.clients(id) on delete set null,
  client_name text not null default '',
  issue_date date not null default current_date,
  due_date date not null default current_date,
  status text not null default 'en attente' check (status in ('payée', 'en attente', 'en retard', 'brouillon')),
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(14, 2) not null default 0 check (subtotal >= 0),
  tax_rate numeric(5, 2) not null default 0 check (tax_rate >= 0 and tax_rate <= 100),
  tax numeric(14, 2) not null default 0 check (tax >= 0),
  total numeric(14, 2) not null default 0 check (total >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, number)
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  number text not null,
  supplier_id uuid references public.suppliers(id) on delete set null,
  supplier_name text not null default '',
  order_date date not null default current_date,
  expected_date date not null default current_date,
  status text not null default 'en cours' check (status in ('reçu', 'en cours', 'brouillon')),
  items jsonb not null default '[]'::jsonb,
  total numeric(14, 2) not null default 0 check (total >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, number)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null default 'Autre',
  description text not null,
  amount numeric(14, 2) not null check (amount > 0),
  expense_date date not null default current_date,
  supplier text not null default '',
  status text not null default 'à payer' check (status in ('payée', 'à payer')),
  created_at timestamptz not null default now()
);

create index if not exists clients_user_created_idx on public.clients (user_id, created_at desc);
create index if not exists suppliers_user_created_idx on public.suppliers (user_id, created_at desc);
create index if not exists products_user_created_idx on public.products (user_id, created_at desc);
create index if not exists employees_user_created_idx on public.employees (user_id, created_at desc);
create index if not exists invoices_user_created_idx on public.invoices (user_id, created_at desc);
create index if not exists purchases_user_created_idx on public.purchases (user_id, created_at desc);
create index if not exists expenses_user_created_idx on public.expenses (user_id, created_at desc);

-- Les politiques sont recréées de façon idempotente pour faciliter les migrations.
do $$
declare
  table_name text;
begin
  foreach table_name in array array['clients', 'suppliers', 'products', 'employees', 'invoices', 'purchases', 'expenses'] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('drop policy if exists "Users can view own %I" on public.%I', table_name, table_name);
    execute format('create policy "Users can view own %I" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', table_name, table_name);
    execute format('drop policy if exists "Users can create own %I" on public.%I', table_name, table_name);
    execute format('create policy "Users can create own %I" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', table_name, table_name);
    execute format('drop policy if exists "Users can update own %I" on public.%I', table_name, table_name);
    execute format('create policy "Users can update own %I" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', table_name, table_name);
    execute format('drop policy if exists "Users can delete own %I" on public.%I', table_name, table_name);
    execute format('create policy "Users can delete own %I" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', table_name, table_name);
    execute format('revoke all on public.%I from anon', table_name);
    execute format('grant select, insert, update, delete on public.%I to authenticated', table_name);
  end loop;
end $$;
