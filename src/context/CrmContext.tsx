import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { ROLES, RoleDefinition } from '../config/rbac';
import { INITIAL_DEMO_STATE } from '../data/demoData';
import {
  fetchAllCrmRecords,
  fetchUserProfile,
  fromAccount,
  fromCapa,
  fromCoa,
  fromLead,
  fromOpportunity,
  fromOrder,
  fromSample,
  fromTeamMember,
  fromVisit,
  resetSupabaseSeedData,
  upsertTableRow,
} from '../lib/crmDb';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  Account,
  CapaRecord,
  CoaDocument,
  CrmState,
  Lead,
  Opportunity,
  Order,
  SampleRequest,
  TeamMember,
  UserProfile,
  Visit,
} from '../types/crm';

const STORAGE_KEY = 'century_pharma_crm_v1';

export type SyncStatus = 'connecting' | 'synced' | 'saving' | 'offline' | 'error';

interface AuthResult {
  ok: boolean;
  message?: string;
  needsEmailConfirmation?: boolean;
}

interface CrmContextValue {
  state: CrmState;
  roleDef: RoleDefinition;
  session: Session | null;
  userProfile: UserProfile | null;
  authLoading: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (fullName: string, email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  refreshFromSupabase: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  upsertAccount: (account: Account) => void;
  upsertLead: (lead: Lead) => void;
  convertLeadToOpportunity: (leadId: string) => void;
  upsertOpportunity: (opp: Opportunity) => void;
  upsertVisit: (visit: Visit) => void;
  upsertSample: (sample: SampleRequest) => void;
  upsertOrder: (order: Order) => void;
  upsertCoa: (coa: CoaDocument) => void;
  upsertCapa: (capa: CapaRecord) => void;
  upsertTeamMember: (member: TeamMember) => void;
}

const CrmContext = createContext<CrmContextValue | null>(null);

function loadCachedState(): CrmState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_STATE;
    const parsed = JSON.parse(raw) as Partial<CrmState>;
    return {
      ...INITIAL_DEMO_STATE,
      ...parsed,
      activeRole:
        parsed.activeRole && parsed.activeRole in ROLES
          ? parsed.activeRole
          : INITIAL_DEMO_STATE.activeRole,
    };
  } catch {
    return INITIAL_DEMO_STATE;
  }
}

function upsertById<T extends { id: string }>(items: T[], item: T): T[] {
  const idx = items.findIndex((x) => x.id === item.id);
  if (idx === -1) return [item, ...items];
  const next = [...items];
  next[idx] = item;
  return next;
}

export const CrmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CrmState>(loadCachedState);
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isSupabaseConfigured ? 'connecting' : 'offline'
  );
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const loadAuthenticatedWorkspace = useCallback(async (activeSession: Session | null) => {
    if (!activeSession || !supabase) {
      setUserProfile(null);
      setSyncStatus(isSupabaseConfigured ? 'offline' : 'offline');
      return;
    }

    setSyncStatus('connecting');
    setSyncError(null);
    try {
      const [profile, remote] = await Promise.all([
        fetchUserProfile(activeSession.user.id),
        fetchAllCrmRecords(),
      ]);

      if (profile) {
        setUserProfile(profile);
        setState((prev) => ({
          ...prev,
          activeRole: profile.roleId,
          ...(remote ?? {}),
        }));
      } else if (remote) {
        setState((prev) => ({ ...prev, ...remote }));
      }
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err instanceof Error ? err.message : 'Failed to load workspace from Supabase');
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    void supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      await loadAuthenticatedWorkspace(data.session);
      if (mounted) setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      void loadAuthenticatedWorkspace(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadAuthenticatedWorkspace]);

  const refreshFromSupabase = useCallback(async () => {
    await loadAuthenticatedWorkspace(session);
  }, [loadAuthenticatedWorkspace, session]);

  const syncWrite = useCallback(async (op: () => Promise<void>) => {
    if (!isSupabaseConfigured || !supabase) return;
    setSyncStatus('saving');
    setSyncError(null);
    try {
      await op();
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err instanceof Error ? err.message : 'Supabase write failed');
    }
  }, []);

  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return { ok: false, message: 'Supabase client is not configured.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) {
      return { ok: false, message: error.message };
    }
    setSession(data.session);
    await loadAuthenticatedWorkspace(data.session);
    return { ok: true };
  };

  const signUp = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<AuthResult> => {
    if (!supabase) {
      return { ok: false, message: 'Supabase client is not configured.' };
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });
    if (error) {
      return { ok: false, message: error.message };
    }
    if (!data.session) {
      return {
        ok: true,
        needsEmailConfirmation: true,
        message:
          'Account created! Check your email inbox to confirm your address before signing in.',
      };
    }
    setSession(data.session);
    await loadAuthenticatedWorkspace(data.session);
    return { ok: true };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUserProfile(null);
  };

  const roleDef: RoleDefinition = useMemo(() => {
    const activeRole = userProfile?.roleId ?? state.activeRole;
    const base = ROLES[activeRole];
    if (!userProfile) return base;
    return {
      ...base,
      personaName: userProfile.fullName,
      personaTitle: userProfile.roleTitle,
      assignedRegion: userProfile.region,
    };
  }, [userProfile, state.activeRole]);

  const resetDemoData = async () => {
    setState((prev) => ({
      ...INITIAL_DEMO_STATE,
      activeRole: prev.activeRole,
      team: prev.team,
    }));
    if (isSupabaseConfigured && session) {
      await syncWrite(async () => {
        await resetSupabaseSeedData();
      });
    }
  };

  const upsertAccount = (account: Account) => {
    setState((prev) => ({ ...prev, accounts: upsertById(prev.accounts, account) }));
    void syncWrite(() => upsertTableRow('accounts', fromAccount(account)));
  };

  const upsertLead = (lead: Lead) => {
    setState((prev) => ({ ...prev, leads: upsertById(prev.leads, lead) }));
    void syncWrite(() => upsertTableRow('leads', fromLead(lead)));
  };

  const convertLeadToOpportunity = (leadId: string) => {
    const lead = state.leads.find((l) => l.id === leadId);
    if (!lead || lead.status === 'Converted') return;

    const existingAcc = state.accounts.find(
      (a) => a.name.toLowerCase() === lead.companyName.toLowerCase()
    );
    const accountId = existingAcc?.id ?? `ACC-${Math.floor(110 + Math.random() * 880)}`;

    const createdAccount: Account | null = existingAcc
      ? null
      : {
          id: accountId,
          name: lead.companyName,
          segment: 'Formulation',
          region: lead.region,
          country: lead.region,
          tier: 'Tier 2 Growth',
          primaryApiInterest: lead.apiProduct,
          gmpAuditStatus: 'Audit Scheduled',
          owner: lead.assignedTo,
          annualPotentialUsd: lead.estimatedVolumeKg * 320,
          contactName: lead.contactName,
          contactEmail: lead.email,
        };

    const newOpp: Opportunity = {
      id: `OPP-${Math.floor(310 + Math.random() * 680)}`,
      title: `${lead.companyName} — ${lead.apiProduct.split(' ')[0]} Supply`,
      accountId,
      accountName: lead.companyName,
      region: lead.region,
      apiProduct: lead.apiProduct,
      volumeKg: lead.estimatedVolumeKg,
      valueUsd: lead.estimatedVolumeKg * 280,
      stage: 'Qualification',
      probability: 30,
      expectedClose: '2027-02-28',
      owner: lead.assignedTo,
    };

    const updatedLead: Lead = { ...lead, status: 'Converted' };

    setState((prev) => ({
      ...prev,
      accounts: createdAccount ? [createdAccount, ...prev.accounts] : prev.accounts,
      leads: prev.leads.map((l) => (l.id === leadId ? updatedLead : l)),
      opportunities: [newOpp, ...prev.opportunities],
    }));

    void syncWrite(async () => {
      if (createdAccount) {
        await upsertTableRow('accounts', fromAccount(createdAccount));
      }
      await Promise.all([
        upsertTableRow('leads', fromLead(updatedLead)),
        upsertTableRow('opportunities', fromOpportunity(newOpp)),
      ]);
    });
  };

  const upsertOpportunity = (opp: Opportunity) => {
    setState((prev) => ({ ...prev, opportunities: upsertById(prev.opportunities, opp) }));
    void syncWrite(() => upsertTableRow('opportunities', fromOpportunity(opp)));
  };

  const upsertVisit = (visit: Visit) => {
    setState((prev) => ({ ...prev, visits: upsertById(prev.visits, visit) }));
    void syncWrite(() => upsertTableRow('visits', fromVisit(visit)));
  };

  const upsertSample = (sample: SampleRequest) => {
    setState((prev) => ({ ...prev, samples: upsertById(prev.samples, sample) }));
    void syncWrite(() => upsertTableRow('samples', fromSample(sample)));
  };

  const upsertOrder = (order: Order) => {
    setState((prev) => ({ ...prev, orders: upsertById(prev.orders, order) }));
    void syncWrite(() => upsertTableRow('orders', fromOrder(order)));
  };

  const upsertCoa = (coa: CoaDocument) => {
    setState((prev) => ({ ...prev, coas: upsertById(prev.coas, coa) }));
    void syncWrite(() => upsertTableRow('coas', fromCoa(coa)));
  };

  const upsertCapa = (capa: CapaRecord) => {
    setState((prev) => ({ ...prev, capas: upsertById(prev.capas, capa) }));
    void syncWrite(() => upsertTableRow('capas', fromCapa(capa)));
  };

  const upsertTeamMember = (member: TeamMember) => {
    setState((prev) => ({ ...prev, team: upsertById(prev.team, member) }));
    void syncWrite(async () => {
      await upsertTableRow('team_members', fromTeamMember(member));
      if (session) {
        const refreshed = await fetchUserProfile(session.user.id);
        if (refreshed) setUserProfile(refreshed);
      }
    });
  };

  return (
    <CrmContext.Provider
      value={{
        state,
        roleDef,
        session,
        userProfile,
        authLoading,
        syncStatus,
        syncError,
        signIn,
        signUp,
        signOut,
        refreshFromSupabase,
        resetDemoData,
        upsertAccount,
        upsertLead,
        convertLeadToOpportunity,
        upsertOpportunity,
        upsertVisit,
        upsertSample,
        upsertOrder,
        upsertCoa,
        upsertCapa,
        upsertTeamMember,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

export function useCrm() {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used inside CrmProvider');
  return ctx;
}
