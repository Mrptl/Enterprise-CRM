export type RoleId =
  | 'commercial_director'
  | 'regional_manager'
  | 'field_executive'
  | 'quality_regulatory';

export type ModuleId =
  | 'dashboard'
  | 'accounts'
  | 'leads'
  | 'opportunities'
  | 'visits'
  | 'samples'
  | 'orders'
  | 'quality'
  | 'reports'
  | 'team';

export type RegionName = 'India West' | 'India South' | 'Europe & UK' | 'LATAM & MENA' | 'North America';

export interface Account {
  id: string;
  name: string;
  segment: 'Formulation' | 'CDMO / CMO' | 'Global Generics' | 'Specialty Biotech';
  region: RegionName;
  country: string;
  tier: 'Tier 1 Strategic' | 'Tier 2 Growth' | 'Export Partner';
  primaryApiInterest: string;
  gmpAuditStatus: 'Approved' | 'Audit Scheduled' | 'Re-qualification Due';
  owner: string;
  annualPotentialUsd: number;
  contactName: string;
  contactEmail: string;
}

export type LeadStatus = 'New' | 'Contacted' | 'Technical Eval' | 'Qualified' | 'Converted';

export interface Lead {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  source: 'CPHI Worldwide' | 'DCAT Week' | 'Inbound Web' | 'Partner Referral';
  region: RegionName;
  apiProduct: string;
  estimatedVolumeKg: number;
  status: LeadStatus;
  assignedTo: string;
  createdAt: string;
}

export type OpportunityStage =
  | 'Qualification'
  | 'DMF / Tech Dossier'
  | 'Sample Eval'
  | 'Commercial Quote'
  | 'Negotiation'
  | 'Closed Won'
  | 'Closed Lost';

export interface Opportunity {
  id: string;
  title: string;
  accountId: string;
  accountName: string;
  region: RegionName;
  apiProduct: string;
  volumeKg: number;
  valueUsd: number;
  stage: OpportunityStage;
  probability: number;
  expectedClose: string;
  owner: string;
}

export type VisitStatus = 'Scheduled' | 'Completed' | 'Rescheduled';

export interface Visit {
  id: string;
  accountId: string;
  accountName: string;
  region: RegionName;
  visitType: 'Plant Tech Review' | 'Commercial Negotiation' | 'GMP Audit Prep' | 'Sample Follow-up';
  scheduledDate: string;
  scheduledTime: string;
  representative: string;
  status: VisitStatus;
  notes: string;
  nextAction: string;
}

export type SampleStatus =
  | 'Requested'
  | 'RM Approved'
  | 'QA Cleared'
  | 'Dispatched'
  | 'Delivered'
  | 'Rejected';

export interface SampleRequest {
  id: string;
  accountId: string;
  accountName: string;
  region: RegionName;
  apiProduct: string;
  batchNumber: string;
  quantity: string;
  purpose: 'Formulation R&D' | 'Stability Batch' | 'Regulatory Filing' | 'Impurity Profiling';
  coaStatus: 'Attached' | 'Pending QC' | 'Verified';
  status: SampleStatus;
  requestedBy: string;
  requestedDate: string;
  trackingCode?: string;
}

export type OrderStatus =
  | 'PO Received'
  | 'Batch Allocated'
  | 'QC Release'
  | 'Dispatched'
  | 'Delivered'
  | 'On Hold';

export interface Order {
  id: string;
  poNumber: string;
  accountId: string;
  accountName: string;
  region: RegionName;
  apiProduct: string;
  batchNumber: string;
  quantityKg: number;
  totalValueUsd: number;
  status: OrderStatus;
  orderDate: string;
  targetDelivery: string;
}

export type CoaStatus = 'Valid' | 'Expiring Soon' | 'Pending QC' | 'Expired';

export interface CoaDocument {
  id: string;
  docNumber: string;
  apiProduct: string;
  batchNumber: string;
  dossierRef: string;
  accountName: string;
  issueDate: string;
  expiryDate: string;
  status: CoaStatus;
  reviewer: string;
}

export type CapaSeverity = 'Critical' | 'Major' | 'Minor';
export type CapaStatus = 'Open' | 'In Investigation' | 'Action Plan' | 'Closed';

export interface CapaRecord {
  id: string;
  capaCode: string;
  title: string;
  category: 'Customer Complaint' | 'Batch Deviation' | 'Audit Observation' | 'Stability OOS';
  linkedAccount: string;
  apiProduct: string;
  severity: CapaSeverity;
  status: CapaStatus;
  owner: string;
  dueDate: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email?: string;
  userId?: string;
  roleTitle: string;
  roleId: RoleId;
  region: RegionName | 'Global';
  territory: string;
  quotaUsd: number;
  achievedUsd: number;
  activeStatus: 'Active' | 'On Field Tour' | 'Audit Duty';
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  roleId: RoleId;
  roleTitle: string;
  region: string;
  isActive: boolean;
}

export interface CrmState {
  activeRole: RoleId;
  accounts: Account[];
  leads: Lead[];
  opportunities: Opportunity[];
  visits: Visit[];
  samples: SampleRequest[];
  orders: Order[];
  coas: CoaDocument[];
  capas: CapaRecord[];
  team: TeamMember[];
}
