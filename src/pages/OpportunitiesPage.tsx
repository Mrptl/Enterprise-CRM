import React, { useMemo, useState } from 'react';
import { Columns3, List, Pencil, Plus } from 'lucide-react';
import { CENTURY_APIS } from '../data/demoData';
import { useCrm } from '../context/CrmContext';
import { Opportunity, OpportunityStage, RegionName } from '../types/crm';
import { Badge, formatCurrencyUsd, statusTone } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

const STAGES: OpportunityStage[] = [
  'Qualification',
  'DMF / Tech Dossier',
  'Sample Eval',
  'Commercial Quote',
  'Negotiation',
  'Closed Won',
  'Closed Lost',
];

const REGIONS: RegionName[] = [
  'India West',
  'India South',
  'Europe & UK',
  'LATAM & MENA',
  'North America',
];

const STAGE_PROBABILITY: Record<OpportunityStage, number> = {
  Qualification: 25,
  'DMF / Tech Dossier': 40,
  'Sample Eval': 55,
  'Commercial Quote': 70,
  Negotiation: 85,
  'Closed Won': 100,
  'Closed Lost': 0,
};

export const OpportunitiesPage: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { state, roleDef, upsertOpportunity } = useCrm();
  const [viewMode, setViewMode] = useState<'table' | 'board'>('table');
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [localSearch, setLocalSearch] = useState('');
  const [editing, setEditing] = useState<Opportunity | null>(null);
  const [isNew, setIsNew] = useState(false);

  const canManage = roleDef.permissions.manageOpportunities;

  const filtered = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return state.opportunities.filter((o) => {
      if (stageFilter !== 'ALL' && o.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) ||
        o.accountName.toLowerCase().includes(q) ||
        o.apiProduct.toLowerCase().includes(q)
      );
    });
  }, [state.opportunities, stageFilter, localSearch, globalSearch]);

  const openCreate = () => {
    const defaultAcc = state.accounts[0];
    setIsNew(true);
    setEditing({
      id: `OPP-${Math.floor(310 + Math.random() * 680)}`,
      title: '',
      accountId: defaultAcc?.id ?? 'ACC-101',
      accountName: defaultAcc?.name ?? 'MedVantage Formulations Ltd',
      region: defaultAcc?.region ?? 'India West',
      apiProduct: CENTURY_APIS[0],
      volumeKg: 1000,
      valueUsd: 260000,
      stage: 'Qualification',
      probability: 25,
      expectedClose: '2027-02-15',
      owner: roleDef.personaName,
    });
  };

  const handleStageChange = (opp: Opportunity, nextStage: OpportunityStage) => {
    upsertOpportunity({
      ...opp,
      stage: nextStage,
      probability: STAGE_PROBABILITY[nextStage],
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    upsertOpportunity(editing);
    setEditing(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales Opportunities & Pipeline</h1>
          <p className="page-subtitle">
            Manage API commercial deals from DMF evaluation through contract execution.
          </p>
        </div>
        <div className="page-actions">
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <List size={14} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
              Table
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'board' ? 'active' : ''}`}
              onClick={() => setViewMode('board')}
            >
              <Columns3 size={14} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
              Stage Board
            </button>
          </div>
          {canManage && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={15} />
              New Opportunity
            </button>
          )}
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="card">
          <div className="toolbar">
            <div className="toolbar-filters">
              <input
                type="search"
                className="input"
                placeholder="Search deal, account, API..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                style={{ minWidth: 220 }}
              />
              <select
                className="select"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
              >
                <option value="ALL">All Sales Stages</option>
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <span className="tabular" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Total:{' '}
              <strong>
                {formatCurrencyUsd(filtered.reduce((sum, o) => sum + o.valueUsd, 0))}
              </strong>
            </span>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Opportunity</th>
                  <th>Account</th>
                  <th>API Product & Volume</th>
                  <th>Stage</th>
                  <th>Value (USD)</th>
                  <th>Close Date</th>
                  <th>Owner</th>
                  {canManage && <th style={{ textAlign: 'right' }}>Edit</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((opp) => (
                  <tr key={opp.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{opp.title}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {opp.id} • {opp.probability}% prob
                      </div>
                    </td>
                    <td>
                      <div>{opp.accountName}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{opp.region}</div>
                    </td>
                    <td>
                      <div>{opp.apiProduct}</div>
                      <div className="tabular" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {opp.volumeKg.toLocaleString()} kg
                      </div>
                    </td>
                    <td>
                      {canManage ? (
                        <select
                          className="select"
                          style={{ padding: '4px 8px', fontSize: 12 }}
                          value={opp.stage}
                          onChange={(e) =>
                            handleStageChange(opp, e.target.value as OpportunityStage)
                          }
                        >
                          {STAGES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Badge tone={statusTone(opp.stage)}>{opp.stage}</Badge>
                      )}
                    </td>
                    <td className="tabular" style={{ fontWeight: 600 }}>
                      {formatCurrencyUsd(opp.valueUsd)}
                    </td>
                    <td className="mono" style={{ fontSize: 12 }}>
                      {opp.expectedClose}
                    </td>
                    <td>{opp.owner}</td>
                    {canManage && (
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setIsNew(false);
                            setEditing({ ...opp });
                          }}
                        >
                          <Pencil size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 12,
          }}
        >
          {STAGES.filter((s) => s !== 'Closed Lost').map((stage) => {
            const items = filtered.filter((o) => o.stage === stage);
            const sum = items.reduce((s, o) => s + o.valueUsd, 0);
            return (
              <div key={stage} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="card-header" style={{ padding: '10px 14px' }}>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 700 }}>{stage}</div>
                    <div className="tabular" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {items.length} deals • {formatCurrencyUsd(sum)}
                    </div>
                  </div>
                </div>
                <div
                  className="card-body"
                  style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}
                >
                  {items.length === 0 ? (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: 8 }}>
                      No deals in stage
                    </div>
                  ) : (
                    items.map((opp) => (
                      <div
                        key={opp.id}
                        style={{
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 8,
                          padding: 10,
                          background: 'var(--bg-app)',
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: 12.5, marginBottom: 4 }}>
                          {opp.title}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                          {opp.accountName}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginTop: 8,
                          }}
                        >
                          <strong className="tabular" style={{ color: 'var(--brand-primary)' }}>
                            {formatCurrencyUsd(opp.valueUsd)}
                          </strong>
                          {canManage && (
                            <select
                              className="select"
                              style={{ padding: '2px 6px', fontSize: 11 }}
                              value={opp.stage}
                              onChange={(e) =>
                                handleStageChange(opp, e.target.value as OpportunityStage)
                              }
                            >
                              {STAGES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'New Opportunity' : `Edit ${editing?.title ?? 'Opportunity'}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" form="opp-form" className="btn btn-primary">
              Save Opportunity
            </button>
          </>
        }
      >
        {editing && (
          <form id="opp-form" onSubmit={handleSave} className="form-grid">
            <div className="form-field full">
              <label className="form-label">Opportunity Title</label>
              <input
                required
                className="input"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Customer Account</label>
              <select
                className="select"
                value={editing.accountId}
                onChange={(e) => {
                  const acc = state.accounts.find((a) => a.id === e.target.value);
                  setEditing({
                    ...editing,
                    accountId: e.target.value,
                    accountName: acc?.name ?? editing.accountName,
                    region: acc?.region ?? editing.region,
                  });
                }}
              >
                {state.accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Region</label>
              <select
                className="select"
                value={editing.region}
                onChange={(e) =>
                  setEditing({ ...editing, region: e.target.value as RegionName })
                }
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field full">
              <label className="form-label">API Product</label>
              <select
                className="select"
                value={editing.apiProduct}
                onChange={(e) => setEditing({ ...editing, apiProduct: e.target.value })}
              >
                {CENTURY_APIS.map((api) => (
                  <option key={api} value={api}>
                    {api}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Volume (kg)</label>
              <input
                type="number"
                min={1}
                className="input"
                value={editing.volumeKg}
                onChange={(e) => setEditing({ ...editing, volumeKg: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Deal Value (USD)</label>
              <input
                type="number"
                min={0}
                step={5000}
                className="input"
                value={editing.valueUsd}
                onChange={(e) => setEditing({ ...editing, valueUsd: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Sales Stage</label>
              <select
                className="select"
                value={editing.stage}
                onChange={(e) => {
                  const st = e.target.value as OpportunityStage;
                  setEditing({
                    ...editing,
                    stage: st,
                    probability: STAGE_PROBABILITY[st],
                  });
                }}
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Expected Close</label>
              <input
                type="date"
                className="input"
                value={editing.expectedClose}
                onChange={(e) => setEditing({ ...editing, expectedClose: e.target.value })}
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
