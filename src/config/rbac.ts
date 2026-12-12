import { ModuleId, RoleId } from '../types/crm';

export interface RoleDefinition {
  id: RoleId;
  label: string;
  personaName: string;
  personaTitle: string;
  assignedRegion?: string;
  summary: string;
  allowedModules: ModuleId[];
  permissions: {
    manageAccounts: boolean;
    manageLeads: boolean;
    manageOpportunities: boolean;
    logVisits: boolean;
    requestSamples: boolean;
    approveSamplesRM: boolean;
    clearSamplesQA: boolean;
    dispatchSamples: boolean;
    manageOrders: boolean;
    manageCoas: boolean;
    createCapa: boolean;
    closeCapa: boolean;
    viewFinancialReports: boolean;
    manageTeam: boolean;
  };
}

export const ROLES: Record<RoleId, RoleDefinition> = {
  commercial_director: {
    id: 'commercial_director',
    label: 'Commercial Director',
    personaName: 'Dr. Arvind Kulkarni',
    personaTitle: 'VP & Commercial Director (Global API)',
    summary: 'Full global commercial visibility, approvals, pipeline governance, and team quotas.',
    allowedModules: [
      'dashboard',
      'accounts',
      'leads',
      'opportunities',
      'visits',
      'samples',
      'orders',
      'quality',
      'reports',
      'team',
    ],
    permissions: {
      manageAccounts: true,
      manageLeads: true,
      manageOpportunities: true,
      logVisits: true,
      requestSamples: true,
      approveSamplesRM: true,
      clearSamplesQA: false,
      dispatchSamples: true,
      manageOrders: true,
      manageCoas: false,
      createCapa: true,
      closeCapa: false,
      viewFinancialReports: true,
      manageTeam: true,
    },
  },
  regional_manager: {
    id: 'regional_manager',
    label: 'Regional Manager',
    personaName: 'Meera Deshmukh',
    personaTitle: 'Regional Sales Manager — India West & Europe',
    assignedRegion: 'India West',
    summary: 'Manages regional accounts, pipeline progression, RM sample approvals, and regional team.',
    allowedModules: [
      'dashboard',
      'accounts',
      'leads',
      'opportunities',
      'visits',
      'samples',
      'orders',
      'quality',
      'reports',
      'team',
    ],
    permissions: {
      manageAccounts: true,
      manageLeads: true,
      manageOpportunities: true,
      logVisits: true,
      requestSamples: true,
      approveSamplesRM: true,
      clearSamplesQA: false,
      dispatchSamples: true,
      manageOrders: true,
      manageCoas: false,
      createCapa: true,
      closeCapa: false,
      viewFinancialReports: true,
      manageTeam: false,
    },
  },
  field_executive: {
    id: 'field_executive',
    label: 'Field Executive',
    personaName: 'Rohan Nair',
    personaTitle: 'Senior Key Account Executive',
    assignedRegion: 'India West',
    summary: 'Field visits, lead qualification, sample requests, and order creation for assigned accounts.',
    allowedModules: [
      'dashboard',
      'accounts',
      'leads',
      'opportunities',
      'visits',
      'samples',
      'orders',
      'quality',
    ],
    permissions: {
      manageAccounts: true,
      manageLeads: true,
      manageOpportunities: true,
      logVisits: true,
      requestSamples: true,
      approveSamplesRM: false,
      clearSamplesQA: false,
      dispatchSamples: false,
      manageOrders: true,
      manageCoas: false,
      createCapa: true,
      closeCapa: false,
      viewFinancialReports: false,
      manageTeam: false,
    },
  },
  quality_regulatory: {
    id: 'quality_regulatory',
    label: 'Quality & Regulatory',
    personaName: 'Dr. Kavita Iyer',
    personaTitle: 'Head of QA & Regulatory Affairs',
    summary: 'COA/DMF governance, CAPA investigation & closure, and QA clearance for API samples.',
    allowedModules: [
      'dashboard',
      'accounts',
      'visits',
      'samples',
      'orders',
      'quality',
      'reports',
    ],
    permissions: {
      manageAccounts: false,
      manageLeads: false,
      manageOpportunities: false,
      logVisits: true,
      requestSamples: false,
      approveSamplesRM: false,
      clearSamplesQA: true,
      dispatchSamples: false,
      manageOrders: false,
      manageCoas: true,
      createCapa: true,
      closeCapa: true,
      viewFinancialReports: false,
      manageTeam: false,
    },
  },
};

export interface NavItemConfig {
  id: ModuleId;
  label: string;
  group: 'Overview' | 'Commercial' | 'Fulfillment & QA' | 'Administration';
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', group: 'Overview' },
  { id: 'accounts', label: 'Accounts', group: 'Commercial' },
  { id: 'leads', label: 'Leads', group: 'Commercial' },
  { id: 'opportunities', label: 'Opportunities', group: 'Commercial' },
  { id: 'visits', label: 'Visits', group: 'Commercial' },
  { id: 'samples', label: 'Samples', group: 'Fulfillment & QA' },
  { id: 'orders', label: 'Orders', group: 'Fulfillment & QA' },
  { id: 'quality', label: 'Quality & Regulatory', group: 'Fulfillment & QA' },
  { id: 'reports', label: 'Reports', group: 'Administration' },
  { id: 'team', label: 'Team', group: 'Administration' },
];
