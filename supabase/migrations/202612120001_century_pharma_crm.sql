-- Century Pharma Pvt Ltd Enterprise CRM Schema

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.accounts (
  id text primary key,
  name text not null,
  segment text not null check (segment in ('Formulation', 'CDMO / CMO', 'Global Generics', 'Specialty Biotech')),
  region text not null check (region in ('India West', 'India South', 'Europe & UK', 'LATAM & MENA', 'North America')),
  country text not null,
  tier text not null check (tier in ('Tier 1 Strategic', 'Tier 2 Growth', 'Export Partner')),
  primary_api_interest text not null,
  gmp_audit_status text not null check (gmp_audit_status in ('Approved', 'Audit Scheduled', 'Re-qualification Due')),
  owner text not null,
  annual_potential_usd numeric(14, 2) not null default 0,
  contact_name text not null default '',
  contact_email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id text primary key,
  company_name text not null,
  contact_name text not null,
  email text not null default '',
  source text not null check (source in ('CPHI Worldwide', 'DCAT Week', 'Inbound Web', 'Partner Referral')),
  region text not null check (region in ('India West', 'India South', 'Europe & UK', 'LATAM & MENA', 'North America')),
  api_product text not null,
  estimated_volume_kg numeric(12, 2) not null default 0,
  status text not null check (status in ('New', 'Contacted', 'Technical Eval', 'Qualified', 'Converted')),
  assigned_to text not null,
  created_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.opportunities (
  id text primary key,
  title text not null,
  account_id text references public.accounts(id) on delete set null,
  account_name text not null,
  region text not null check (region in ('India West', 'India South', 'Europe & UK', 'LATAM & MENA', 'North America')),
  api_product text not null,
  volume_kg numeric(12, 2) not null default 0,
  value_usd numeric(14, 2) not null default 0,
  stage text not null check (stage in ('Qualification', 'DMF / Tech Dossier', 'Sample Eval', 'Commercial Quote', 'Negotiation', 'Closed Won', 'Closed Lost')),
  probability integer not null default 25 check (probability >= 0 and probability <= 100),
  expected_close date not null,
  owner text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists opportunities_account_id_idx on public.opportunities (account_id);

create table if not exists public.visits (
  id text primary key,
  account_id text references public.accounts(id) on delete set null,
  account_name text not null,
  region text not null check (region in ('India West', 'India South', 'Europe & UK', 'LATAM & MENA', 'North America')),
  visit_type text not null check (visit_type in ('Plant Tech Review', 'Commercial Negotiation', 'GMP Audit Prep', 'Sample Follow-up')),
  scheduled_date date not null,
  scheduled_time text not null,
  representative text not null,
  status text not null check (status in ('Scheduled', 'Completed', 'Rescheduled')),
  notes text not null default '',
  next_action text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists visits_account_id_idx on public.visits (account_id);

create table if not exists public.samples (
  id text primary key,
  account_id text references public.accounts(id) on delete set null,
  account_name text not null,
  region text not null check (region in ('India West', 'India South', 'Europe & UK', 'LATAM & MENA', 'North America')),
  api_product text not null,
  batch_number text not null,
  quantity text not null,
  purpose text not null check (purpose in ('Formulation R&D', 'Stability Batch', 'Regulatory Filing', 'Impurity Profiling')),
  coa_status text not null check (coa_status in ('Attached', 'Pending QC', 'Verified')),
  status text not null check (status in ('Requested', 'RM Approved', 'QA Cleared', 'Dispatched', 'Delivered', 'Rejected')),
  requested_by text not null,
  requested_date date not null default current_date,
  tracking_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists samples_account_id_idx on public.samples (account_id);

create table if not exists public.orders (
  id text primary key,
  po_number text not null,
  account_id text references public.accounts(id) on delete set null,
  account_name text not null,
  region text not null check (region in ('India West', 'India South', 'Europe & UK', 'LATAM & MENA', 'North America')),
  api_product text not null,
  batch_number text not null,
  quantity_kg numeric(12, 2) not null default 0,
  total_value_usd numeric(14, 2) not null default 0,
  status text not null check (status in ('PO Received', 'Batch Allocated', 'QC Release', 'Dispatched', 'Delivered', 'On Hold')),
  order_date date not null default current_date,
  target_delivery date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_account_id_idx on public.orders (account_id);

create table if not exists public.coas (
  id text primary key,
  doc_number text not null,
  api_product text not null,
  batch_number text not null,
  dossier_ref text not null,
  account_name text not null,
  issue_date date not null,
  expiry_date date not null,
  status text not null check (status in ('Valid', 'Expiring Soon', 'Pending QC', 'Expired')),
  reviewer text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.capas (
  id text primary key,
  capa_code text not null,
  title text not null,
  category text not null check (category in ('Customer Complaint', 'Batch Deviation', 'Audit Observation', 'Stability OOS')),
  linked_account text not null,
  api_product text not null,
  severity text not null check (severity in ('Critical', 'Major', 'Minor')),
  status text not null check (status in ('Open', 'In Investigation', 'Action Plan', 'Closed')),
  owner text not null,
  due_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id text primary key,
  name text not null,
  role_title text not null,
  role_id text not null check (role_id in ('commercial_director', 'regional_manager', 'field_executive', 'quality_regulatory')),
  region text not null,
  territory text not null,
  quota_usd numeric(14, 2) not null default 0,
  achieved_usd numeric(14, 2) not null default 0,
  active_status text not null check (active_status in ('Active', 'On Field Tour', 'Audit Duty')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
