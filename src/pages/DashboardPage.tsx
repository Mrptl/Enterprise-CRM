import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  Globe2,
  PackageCheck,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { ModuleId, OpportunityStage, RegionName } from '../types/crm';
import { Badge, formatCurrencyUsd, statusTone } from '../components/ui/Badge';

interface DashboardPageProps {
  onNavigate: (mod: ModuleId) => void;
}

const PIPELINE_STAGES: OpportunityStage[] = [
  'Qualification',
  'DMF / Tech Dossier',
  'Sample Eval',
  'Commercial Quote',
  'Negotiation',
  'Closed Won',
];

const REGIONS: RegionName[] = [
  'India West',
  'India South',
  'Europe & UK',
  'LATAM & MENA',
  'North America',
];

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { state, roleDef, upsertVisit, upsertSample } = useCrm();

  const openOpps = state.opportunities.filter(
    (o) => o.stage !== 'Closed Won' && o.stage !== 'Closed Lost'
  );
  const pipelineTotal = openOpps.reduce((sum, o) => sum + o.valueUsd, 0);
  const wonTotal = state.opportunities
    .filter((o) => o.stage === 'Closed Won')
    .reduce((sum, o) => sum + o.valueUsd, 0);

  const pendingSamples = state.samples.filter(
    (s) => s.status === 'Requested' || s.status === 'RM Approved' || s.status === 'QA Cleared'
  );
  const openCapas = state.capas.filter((c) => c.status !== 'Closed');
  const criticalCapas = openCapas.filter((c) => c.severity === 'Critical');
  const coaAlerts = state.coas.filter(
    (c) => c.status === 'Expired' || c.status === 'Expiring Soon' || c.status === 'Pending QC'
  );

  const activeOrders = state.orders.filter((o) => o.status !== 'Delivered');
  const todaysVisits = state.visits.filter((v) => v.scheduledDate === '2026-12-11');

  const maxStageValue = Math.max(
    1,
    ...PIPELINE_STAGES.map((stage) =>
      state.opportunities
        .filter((o) => o.stage === stage)
        .reduce((sum, o) => sum + o.valueUsd, 0)
    )
  );

  // Build Needs-Attention items
  type AttentionItem = {
    id: string;
    category: string;
    title: string;
    detail: string;
    tone: 'danger' | 'warning' | 'info';
    targetModule: ModuleId;
    quickActionLabel?: string;
    onQuickAction?: () => void;
  };

  const attentionItems: AttentionItem[] = [];

  state.samples
    .filter((s) => s.status === 'Requested' || s.status === 'RM Approved')
    .slice(0, 3)
    .forEach((sample) => {
      const canRmApprove = sample.status === 'Requested' && roleDef.permissions.approveSamplesRM;
      const canQaClear = sample.status === 'RM Approved' && roleDef.permissions.clearSamplesQA;
      attentionItems.push({
        id: `att-${sample.id}`,
        category: 'Sample Workflow',
        title: `${sample.apiProduct.split(' ')[0]} (${sample.quantity}) — ${sample.accountName}`,
        detail: `Batch ${sample.batchNumber} • Status: ${sample.status} • COA: ${sample.coaStatus}`,
        tone: sample.status === 'Requested' ? 'warning' : 'info',
        targetModule: 'samples',
        quickActionLabel: canRmApprove
          ? 'RM Approve'
          : canQaClear
          ? 'QA Clear'
          : undefined,
        onQuickAction: canRmApprove
          ? () => upsertSample({ ...sample, status: 'RM Approved' })
          : canQaClear
          ? () => upsertSample({ ...sample, status: 'QA Cleared', coaStatus: 'Verified' })
          : undefined,
      });
    });

  state.capas
    .filter((c) => c.status !== 'Closed')
    .slice(0, 2)
    .forEach((capa) => {
      attentionItems.push({
        id: `att-${capa.id}`,
        category: `CAPA • ${capa.severity}`,
        title: `${capa.capaCode}: ${capa.title}`,
        detail: `${capa.linkedAccount} • Due ${capa.dueDate}`,
        tone: capa.severity === 'Critical' ? 'danger' : 'warning',
        targetModule: 'quality',
      });
    });

  state.coas
    .filter((c) => c.status === 'Expired' || c.status === 'Expiring Soon')
    .slice(0, 2)
    .forEach((coa) => {
      attentionItems.push({
        id: `att-${coa.id}`,
        category: 'COA Governance',
        title: `${coa.docNumber} (${coa.apiProduct.split(' ')[0]}) — ${coa.status}`,
        detail: `Batch ${coa.batchNumber} • Expiry ${coa.expiryDate}`,
        tone: coa.status === 'Expired' ? 'danger' : 'warning',
        targetModule: 'quality',
      });
    });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Executive & Operational Dashboard</h1>
          <p className="page-subtitle">
            Signed in as <strong>{roleDef.personaName}</strong> ({roleDef.label}) — {roleDef.summary}
          </p>
        </div>
        <div className="page-actions">
          {roleDef.allowedModules.includes('samples') && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('samples')}
            >
              <FlaskConical size={15} />
              Sample Queue ({pendingSamples.length})
            </button>
          )}
          {roleDef.allowedModules.includes('quality') && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('quality')}
            >
              <ShieldAlert size={15} />
              QA & CAPA Center
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Active API Pipeline</span>
            <div className="kpi-icon">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="kpi-value tabular">{formatCurrencyUsd(pipelineTotal)}</div>
          <div className="kpi-meta">
            <span>{openOpps.length} open opportunities</span>
            <span>•</span>
            <span style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
              {formatCurrencyUsd(wonTotal)} won
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Pending Sample Approvals</span>
            <div className="kpi-icon">
              <FlaskConical size={16} />
            </div>
          </div>
          <div className="kpi-value tabular">{pendingSamples.length}</div>
          <div className="kpi-meta">
            <span>
              {state.samples.filter((s) => s.status === 'Requested').length} awaiting RM •{' '}
              {state.samples.filter((s) => s.status === 'RM Approved').length} awaiting QA
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Open CAPAs & COA Alerts</span>
            <div className="kpi-icon">
              <AlertTriangle size={16} />
            </div>
          </div>
          <div className="kpi-value tabular">{openCapas.length + coaAlerts.length}</div>
          <div className="kpi-meta">
            <span>{criticalCapas.length} critical CAPA</span>
            <span>•</span>
            <span>{coaAlerts.length} COA action(s)</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Active Commercial Orders</span>
            <div className="kpi-icon">
              <PackageCheck size={16} />
            </div>
          </div>
          <div className="kpi-value tabular">{activeOrders.length}</div>
          <div className="kpi-meta">
            <span>
              {formatCurrencyUsd(activeOrders.reduce((s, o) => s + o.totalValueUsd, 0))} in
              fulfillment
            </span>
          </div>
        </div>
      </div>

      {/* Pipeline + Needs Attention */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <TrendingUp size={16} color="var(--brand-primary)" />
              API Sales Pipeline by Stage
            </h2>
            {roleDef.allowedModules.includes('opportunities') && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('opportunities')}
              >
                Open Pipeline <ArrowRight size={14} />
              </button>
            )}
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {PIPELINE_STAGES.map((stage) => {
              const stageOpps = state.opportunities.filter((o) => o.stage === stage);
              const val = stageOpps.reduce((sum, o) => sum + o.valueUsd, 0);
              const pct = Math.round((val / maxStageValue) * 100);
              return (
                <div key={stage} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 12.5,
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{stage}</span>
                    <span className="tabular" style={{ color: 'var(--text-secondary)' }}>
                      {stageOpps.length} deals • <strong>{formatCurrencyUsd(val)}</strong>
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        background:
                          stage === 'Closed Won' ? 'var(--brand-accent)' : 'var(--brand-primary)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <AlertTriangle size={16} color="var(--warning-text)" />
              Needs-Attention Actions
            </h2>
            <Badge tone={attentionItems.length > 0 ? 'warning' : 'success'}>
              {attentionItems.length} open
            </Badge>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {attentionItems.length === 0 ? (
              <div className="empty-state">All workflows are clear. No pending actions.</div>
            ) : (
              <div>
                {attentionItems.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                        <Badge tone={item.tone}>{item.category}</Badge>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.detail}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      {item.quickActionLabel && item.onQuickAction && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={item.onQuickAction}
                        >
                          {item.quickActionLabel}
                        </button>
                      )}
                      {roleDef.allowedModules.includes(item.targetModule) && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onNavigate(item.targetModule)}
                        >
                          View
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Today's Schedule + Regional Performance */}
      <div className="dashboard-grid-equal">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <CalendarClock size={16} color="var(--brand-primary)" />
              Today’s Schedule (Dec 11, 2026)
            </h2>
            {roleDef.allowedModules.includes('visits') && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('visits')}
              >
                All Visits <ArrowRight size={14} />
              </button>
            )}
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {todaysVisits.length === 0 ? (
              <div className="empty-state">No visits scheduled for today.</div>
            ) : (
              todaysVisits.map((visit) => (
                <div
                  key={visit.id}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="mono" style={{ fontSize: 12, fontWeight: 600 }}>
                        {visit.scheduledTime}
                      </span>
                      <span style={{ fontWeight: 600 }}>{visit.accountName}</span>
                      <Badge tone={statusTone(visit.status)}>{visit.status}</Badge>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                      {visit.visitType} • {visit.representative} — {visit.notes}
                    </div>
                  </div>
                  {visit.status !== 'Completed' && roleDef.permissions.logVisits && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => upsertVisit({ ...visit, status: 'Completed' })}
                    >
                      <CheckCircle2 size={13} /> Complete
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Globe2 size={16} color="var(--brand-primary)" />
              Regional Performance
            </h2>
            {roleDef.allowedModules.includes('reports') && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('reports')}
              >
                Reports <ArrowRight size={14} />
              </button>
            )}
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Region</th>
                  <th>Accounts</th>
                  <th>Pipeline</th>
                  <th>Booked Orders</th>
                </tr>
              </thead>
              <tbody>
                {REGIONS.map((region) => {
                  const accCount = state.accounts.filter((a) => a.region === region).length;
                  const pipe = state.opportunities
                    .filter(
                      (o) =>
                        o.region === region &&
                        o.stage !== 'Closed Lost' &&
                        o.stage !== 'Closed Won'
                    )
                    .reduce((s, o) => s + o.valueUsd, 0);
                  const ord = state.orders
                    .filter((o) => o.region === region)
                    .reduce((s, o) => s + o.totalValueUsd, 0);

                  return (
                    <tr key={region}>
                      <td style={{ fontWeight: 600 }}>{region}</td>
                      <td className="tabular">{accCount}</td>
                      <td className="tabular">{formatCurrencyUsd(pipe)}</td>
                      <td className="tabular" style={{ fontWeight: 600, color: 'var(--brand-primary)' }}>
                        {formatCurrencyUsd(ord)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
