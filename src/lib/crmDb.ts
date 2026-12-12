import { INITIAL_DEMO_STATE } from '../data/demoData';
import {
  Account,
  CapaRecord,
  CoaDocument,
  Lead,
  Opportunity,
  Order,
  SampleRequest,
  TeamMember,
  UserProfile,
  Visit,
} from '../types/crm';
import { supabase } from './supabaseClient';

// Row types matching Postgres snake_case columns
interface AccountRow {
  id: string;
  name: string;
  segment: Account['segment'];
  region: Account['region'];
  country: string;
  tier: Account['tier'];
  primary_api_interest: string;
  gmp_audit_status: Account['gmpAuditStatus'];
  owner: string;
  annual_potential_usd: number;
  contact_name: string;
  contact_email: string;
}

interface LeadRow {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  source: Lead['source'];
  region: Lead['region'];
  api_product: string;
  estimated_volume_kg: number;
  status: Lead['status'];
  assigned_to: string;
  created_date: string;
}

interface OpportunityRow {
  id: string;
  title: string;
  account_id: string | null;
  account_name: string;
  region: Opportunity['region'];
  api_product: string;
  volume_kg: number;
  value_usd: number;
  stage: Opportunity['stage'];
  probability: number;
  expected_close: string;
  owner: string;
}

interface VisitRow {
  id: string;
  account_id: string | null;
  account_name: string;
  region: Visit['region'];
  visit_type: Visit['visitType'];
  scheduled_date: string;
  scheduled_time: string;
  representative: string;
  status: Visit['status'];
  notes: string;
  next_action: string;
}

interface SampleRow {
  id: string;
  account_id: string | null;
  account_name: string;
  region: SampleRequest['region'];
  api_product: string;
  batch_number: string;
  quantity: string;
  purpose: SampleRequest['purpose'];
  coa_status: SampleRequest['coaStatus'];
  status: SampleRequest['status'];
  requested_by: string;
  requested_date: string;
  tracking_code: string | null;
}

interface OrderRow {
  id: string;
  po_number: string;
  account_id: string | null;
  account_name: string;
  region: Order['region'];
  api_product: string;
  batch_number: string;
  quantity_kg: number;
  total_value_usd: number;
  status: Order['status'];
  order_date: string;
  target_delivery: string;
}

interface CoaRow {
  id: string;
  doc_number: string;
  api_product: string;
  batch_number: string;
  dossier_ref: string;
  account_name: string;
  issue_date: string;
  expiry_date: string;
  status: CoaDocument['status'];
  reviewer: string;
}

interface CapaRow {
  id: string;
  capa_code: string;
  title: string;
  category: CapaRecord['category'];
  linked_account: string;
  api_product: string;
  severity: CapaRecord['severity'];
  status: CapaRecord['status'];
  owner: string;
  due_date: string;
}

interface TeamMemberRow {
  id: string;
  name: string;
  email: string | null;
  user_id: string | null;
  role_title: string;
  role_id: TeamMember['roleId'];
  region: TeamMember['region'];
  territory: string;
  quota_usd: number;
  achieved_usd: number;
  active_status: TeamMember['activeStatus'];
}

interface ProfileRow {
  id: string;
  email: string;
  full_name: string;
  role_id: UserProfile['roleId'];
  role_title: string;
  region: string;
  is_active: boolean;
}

// Mappers
export const toAccount = (r: AccountRow): Account => ({
  id: r.id,
  name: r.name,
  segment: r.segment,
  region: r.region,
  country: r.country,
  tier: r.tier,
  primaryApiInterest: r.primary_api_interest,
  gmpAuditStatus: r.gmp_audit_status,
  owner: r.owner,
  annualPotentialUsd: Number(r.annual_potential_usd),
  contactName: r.contact_name,
  contactEmail: r.contact_email,
});

export const fromAccount = (a: Account): AccountRow => ({
  id: a.id,
  name: a.name,
  segment: a.segment,
  region: a.region,
  country: a.country,
  tier: a.tier,
  primary_api_interest: a.primaryApiInterest,
  gmp_audit_status: a.gmpAuditStatus,
  owner: a.owner,
  annual_potential_usd: a.annualPotentialUsd,
  contact_name: a.contactName,
  contact_email: a.contactEmail,
});

export const toLead = (r: LeadRow): Lead => ({
  id: r.id,
  companyName: r.company_name,
  contactName: r.contact_name,
  email: r.email,
  source: r.source,
  region: r.region,
  apiProduct: r.api_product,
  estimatedVolumeKg: Number(r.estimated_volume_kg),
  status: r.status,
  assignedTo: r.assigned_to,
  createdAt: r.created_date,
});

export const fromLead = (l: Lead): LeadRow => ({
  id: l.id,
  company_name: l.companyName,
  contact_name: l.contactName,
  email: l.email,
  source: l.source,
  region: l.region,
  api_product: l.apiProduct,
  estimated_volume_kg: l.estimatedVolumeKg,
  status: l.status,
  assigned_to: l.assignedTo,
  created_date: l.createdAt,
});

export const toOpportunity = (r: OpportunityRow): Opportunity => ({
  id: r.id,
  title: r.title,
  accountId: r.account_id ?? '',
  accountName: r.account_name,
  region: r.region,
  apiProduct: r.api_product,
  volumeKg: Number(r.volume_kg),
  valueUsd: Number(r.value_usd),
  stage: r.stage,
  probability: r.probability,
  expectedClose: r.expected_close,
  owner: r.owner,
});

export const fromOpportunity = (o: Opportunity): OpportunityRow => ({
  id: o.id,
  title: o.title,
  account_id: o.accountId || null,
  account_name: o.accountName,
  region: o.region,
  api_product: o.apiProduct,
  volume_kg: o.volumeKg,
  value_usd: o.valueUsd,
  stage: o.stage,
  probability: o.probability,
  expected_close: o.expectedClose,
  owner: o.owner,
});

export const toVisit = (r: VisitRow): Visit => ({
  id: r.id,
  accountId: r.account_id ?? '',
  accountName: r.account_name,
  region: r.region,
  visitType: r.visit_type,
  scheduledDate: r.scheduled_date,
  scheduledTime: r.scheduled_time,
  representative: r.representative,
  status: r.status,
  notes: r.notes,
  nextAction: r.next_action,
});

export const fromVisit = (v: Visit): VisitRow => ({
  id: v.id,
  account_id: v.accountId || null,
  account_name: v.accountName,
  region: v.region,
  visit_type: v.visitType,
  scheduled_date: v.scheduledDate,
  scheduled_time: v.scheduledTime,
  representative: v.representative,
  status: v.status,
  notes: v.notes,
  next_action: v.nextAction,
});

export const toSample = (r: SampleRow): SampleRequest => ({
  id: r.id,
  accountId: r.account_id ?? '',
  accountName: r.account_name,
  region: r.region,
  apiProduct: r.api_product,
  batchNumber: r.batch_number,
  quantity: r.quantity,
  purpose: r.purpose,
  coaStatus: r.coa_status,
  status: r.status,
  requestedBy: r.requested_by,
  requestedDate: r.requested_date,
  trackingCode: r.tracking_code ?? undefined,
});

export const fromSample = (s: SampleRequest): SampleRow => ({
  id: s.id,
  account_id: s.accountId || null,
  account_name: s.accountName,
  region: s.region,
  api_product: s.apiProduct,
  batch_number: s.batchNumber,
  quantity: s.quantity,
  purpose: s.purpose,
  coa_status: s.coaStatus,
  status: s.status,
  requested_by: s.requestedBy,
  requested_date: s.requestedDate,
  tracking_code: s.trackingCode ?? null,
});

export const toOrder = (r: OrderRow): Order => ({
  id: r.id,
  poNumber: r.po_number,
  accountId: r.account_id ?? '',
  accountName: r.account_name,
  region: r.region,
  apiProduct: r.api_product,
  batchNumber: r.batch_number,
  quantityKg: Number(r.quantity_kg),
  totalValueUsd: Number(r.total_value_usd),
  status: r.status,
  orderDate: r.order_date,
  targetDelivery: r.target_delivery,
});

export const fromOrder = (o: Order): OrderRow => ({
  id: o.id,
  po_number: o.poNumber,
  account_id: o.accountId || null,
  account_name: o.accountName,
  region: o.region,
  api_product: o.apiProduct,
  batch_number: o.batchNumber,
  quantity_kg: o.quantityKg,
  total_value_usd: o.totalValueUsd,
  status: o.status,
  order_date: o.orderDate,
  target_delivery: o.targetDelivery,
});

export const toCoa = (r: CoaRow): CoaDocument => ({
  id: r.id,
  docNumber: r.doc_number,
  apiProduct: r.api_product,
  batchNumber: r.batch_number,
  dossierRef: r.dossier_ref,
  accountName: r.account_name,
  issueDate: r.issue_date,
  expiryDate: r.expiry_date,
  status: r.status,
  reviewer: r.reviewer,
});

export const fromCoa = (c: CoaDocument): CoaRow => ({
  id: c.id,
  doc_number: c.docNumber,
  api_product: c.apiProduct,
  batch_number: c.batchNumber,
  dossier_ref: c.dossierRef,
  account_name: c.accountName,
  issue_date: c.issueDate,
  expiry_date: c.expiryDate,
  status: c.status,
  reviewer: c.reviewer,
});

export const toCapa = (r: CapaRow): CapaRecord => ({
  id: r.id,
  capaCode: r.capa_code,
  title: r.title,
  category: r.category,
  linkedAccount: r.linked_account,
  apiProduct: r.api_product,
  severity: r.severity,
  status: r.status,
  owner: r.owner,
  dueDate: r.due_date,
});

export const fromCapa = (c: CapaRecord): CapaRow => ({
  id: c.id,
  capa_code: c.capaCode,
  title: c.title,
  category: c.category,
  linked_account: c.linkedAccount,
  api_product: c.apiProduct,
  severity: c.severity,
  status: c.status,
  owner: c.owner,
  due_date: c.dueDate,
});

export const toTeamMember = (r: TeamMemberRow): TeamMember => ({
  id: r.id,
  name: r.name,
  email: r.email ?? undefined,
  userId: r.user_id ?? undefined,
  roleTitle: r.role_title,
  roleId: r.role_id,
  region: r.region,
  territory: r.territory,
  quotaUsd: Number(r.quota_usd),
  achievedUsd: Number(r.achieved_usd),
  activeStatus: r.active_status,
});

export const fromTeamMember = (m: TeamMember): TeamMemberRow => ({
  id: m.id,
  name: m.name,
  email: m.email ? m.email.trim().toLowerCase() : null,
  user_id: m.userId ?? null,
  role_title: m.roleTitle,
  role_id: m.roleId,
  region: m.region,
  territory: m.territory,
  quota_usd: m.quotaUsd,
  achieved_usd: m.achievedUsd,
  active_status: m.activeStatus,
});

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, role_id, role_title, region, is_active')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as ProfileRow;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    roleId: row.role_id,
    roleTitle: row.role_title,
    region: row.region,
    isActive: row.is_active,
  };
}

export async function fetchAllCrmRecords() {
  if (!supabase) return null;

  const [accRes, leadRes, oppRes, visRes, smpRes, ordRes, coaRes, capaRes, teamRes] =
    await Promise.all([
      supabase.from('accounts').select('*').order('created_at', { ascending: false }),
      supabase.from('leads').select('*').order('created_at', { ascending: false }),
      supabase.from('opportunities').select('*').order('created_at', { ascending: false }),
      supabase.from('visits').select('*').order('scheduled_date', { ascending: false }),
      supabase.from('samples').select('*').order('requested_date', { ascending: false }),
      supabase.from('orders').select('*').order('order_date', { ascending: false }),
      supabase.from('coas').select('*').order('issue_date', { ascending: false }),
      supabase.from('capas').select('*').order('due_date', { ascending: true }),
      supabase.from('team_members').select('*').order('id', { ascending: true }),
    ]);

  const firstError =
    accRes.error ||
    leadRes.error ||
    oppRes.error ||
    visRes.error ||
    smpRes.error ||
    ordRes.error ||
    coaRes.error ||
    capaRes.error ||
    teamRes.error;

  if (firstError) throw firstError;

  return {
    accounts: (accRes.data as AccountRow[]).map(toAccount),
    leads: (leadRes.data as LeadRow[]).map(toLead),
    opportunities: (oppRes.data as OpportunityRow[]).map(toOpportunity),
    visits: (visRes.data as VisitRow[]).map(toVisit),
    samples: (smpRes.data as SampleRow[]).map(toSample),
    orders: (ordRes.data as OrderRow[]).map(toOrder),
    coas: (coaRes.data as CoaRow[]).map(toCoa),
    capas: (capaRes.data as CapaRow[]).map(toCapa),
    team: (teamRes.data as TeamMemberRow[]).map(toTeamMember),
  };
}

export async function upsertTableRow<T extends object>(table: string, row: T) {
  if (!supabase) return;
  const { error } = await supabase.from(table).upsert(row, { onConflict: 'id' });
  if (error) throw error;
}

export async function resetSupabaseSeedData() {
  if (!supabase) return;

  // Reset transactional & master CRM tables while preserving employee auth/role links in team_members
  await Promise.all([
    supabase.from('opportunities').delete().neq('id', ''),
    supabase.from('visits').delete().neq('id', ''),
    supabase.from('samples').delete().neq('id', ''),
    supabase.from('orders').delete().neq('id', ''),
    supabase.from('leads').delete().neq('id', ''),
    supabase.from('coas').delete().neq('id', ''),
    supabase.from('capas').delete().neq('id', ''),
  ]);
  await supabase.from('accounts').delete().neq('id', '');

  await supabase.from('accounts').insert(INITIAL_DEMO_STATE.accounts.map(fromAccount));
  await Promise.all([
    supabase.from('leads').insert(INITIAL_DEMO_STATE.leads.map(fromLead)),
    supabase.from('opportunities').insert(INITIAL_DEMO_STATE.opportunities.map(fromOpportunity)),
    supabase.from('visits').insert(INITIAL_DEMO_STATE.visits.map(fromVisit)),
    supabase.from('samples').insert(INITIAL_DEMO_STATE.samples.map(fromSample)),
    supabase.from('orders').insert(INITIAL_DEMO_STATE.orders.map(fromOrder)),
    supabase.from('coas').insert(INITIAL_DEMO_STATE.coas.map(fromCoa)),
    supabase.from('capas').insert(INITIAL_DEMO_STATE.capas.map(fromCapa)),
  ]);
}
