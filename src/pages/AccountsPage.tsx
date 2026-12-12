import React, { useMemo, useState } from 'react';
import { Building2, Eye, Pencil, Plus } from 'lucide-react';
import { CENTURY_APIS } from '../data/demoData';
import { useCrm } from '../context/CrmContext';
import { Account, RegionName } from '../types/crm';
import { Badge, formatCurrencyUsd, statusTone } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

const REGIONS: RegionName[] = [
  'India West',
  'India South',
  'Europe & UK',
  'LATAM & MENA',
  'North America',
];

const EMPTY_ACCOUNT: Omit<Account, 'id'> = {
  name: '',
  segment: 'Formulation',
  region: 'India West',
  country: 'India',
  tier: 'Tier 2 Growth',
  primaryApiInterest: CENTURY_APIS[0],
  gmpAuditStatus: 'Audit Scheduled',
  owner: 'Rohan Nair',
  annualPotentialUsd: 500000,
  contactName: '',
  contactEmail: '',
};

export const AccountsPage: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { state, roleDef, upsertAccount } = useCrm();
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [localSearch, setLocalSearch] = useState('');
  const [editing, setEditing] = useState<Account | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [viewing, setViewing] = useState<Account | null>(null);

  const canManage = roleDef.permissions.manageAccounts;

  const filtered = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return state.accounts.filter((acc) => {
      if (regionFilter !== 'ALL' && acc.region !== regionFilter) return false;
      if (tierFilter !== 'ALL' && acc.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        acc.name.toLowerCase().includes(q) ||
        acc.primaryApiInterest.toLowerCase().includes(q) ||
        acc.country.toLowerCase().includes(q) ||
        acc.owner.toLowerCase().includes(q)
      );
    });
  }, [state.accounts, regionFilter, tierFilter, localSearch, globalSearch]);

  const openCreate = () => {
    setIsNew(true);
    setEditing({
      id: `ACC-${Math.floor(110 + Math.random() * 880)}`,
      ...EMPTY_ACCOUNT,
      owner: roleDef.personaName,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    upsertAccount(editing);
    setEditing(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">API Customer Accounts</h1>
          <p className="page-subtitle">
            Formulation partners, global generics, and CDMO accounts with GMP audit tracking.
          </p>
        </div>
        <div className="page-actions">
          {canManage && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={15} />
              Add Account
            </button>
          )}
        </div>
      </div>

      {!canManage && (
        <div className="notice-banner">
          Read-only view for <strong>{roleDef.label}</strong>: you can inspect GMP audit status
          and customer dossiers, while commercial account creation is restricted.
        </div>
      )}

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <input
              type="search"
              className="input"
              placeholder="Filter accounts, APIs, owners..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              style={{ minWidth: 220 }}
            />
            <select
              className="select"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
            >
              <option value="ALL">All Regions</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <select
              className="select"
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
            >
              <option value="ALL">All Tiers</option>
              <option value="Tier 1 Strategic">Tier 1 Strategic</option>
              <option value="Tier 2 Growth">Tier 2 Growth</option>
              <option value="Export Partner">Export Partner</option>
            </select>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            Showing {filtered.length} of {state.accounts.length} accounts
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Segment / Tier</th>
                <th>Region</th>
                <th>Primary API Interest</th>
                <th>GMP Status</th>
                <th>Annual Potential</th>
                <th>Owner</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-state">
                    No customer accounts match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((acc) => (
                  <tr key={acc.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{acc.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {acc.country} • {acc.contactName}
                      </div>
                    </td>
                    <td>
                      <div>{acc.segment}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{acc.tier}</div>
                    </td>
                    <td>{acc.region}</td>
                    <td style={{ maxWidth: 230 }}>{acc.primaryApiInterest}</td>
                    <td>
                      <Badge tone={statusTone(acc.gmpAuditStatus)}>{acc.gmpAuditStatus}</Badge>
                    </td>
                    <td className="tabular" style={{ fontWeight: 600 }}>
                      {formatCurrencyUsd(acc.annualPotentialUsd)}
                    </td>
                    <td>{acc.owner}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setViewing(acc)}
                        title="View Account 360"
                      >
                        <Eye size={14} /> 360°
                      </button>
                      {canManage && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setIsNew(false);
                            setEditing({ ...acc });
                          }}
                          title="Edit Account"
                        >
                          <Pencil size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'New API Customer Account' : `Edit ${editing?.name ?? 'Account'}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" form="account-form" className="btn btn-primary">
              Save Account
            </button>
          </>
        }
      >
        {editing && (
          <form id="account-form" onSubmit={handleSave} className="form-grid">
            <div className="form-field full">
              <label className="form-label">Company Name</label>
              <input
                required
                className="input"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Segment</label>
              <select
                className="select"
                value={editing.segment}
                onChange={(e) =>
                  setEditing({ ...editing, segment: e.target.value as Account['segment'] })
                }
              >
                <option value="Formulation">Formulation</option>
                <option value="CDMO / CMO">CDMO / CMO</option>
                <option value="Global Generics">Global Generics</option>
                <option value="Specialty Biotech">Specialty Biotech</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Tier</label>
              <select
                className="select"
                value={editing.tier}
                onChange={(e) =>
                  setEditing({ ...editing, tier: e.target.value as Account['tier'] })
                }
              >
                <option value="Tier 1 Strategic">Tier 1 Strategic</option>
                <option value="Tier 2 Growth">Tier 2 Growth</option>
                <option value="Export Partner">Export Partner</option>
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
            <div className="form-field">
              <label className="form-label">Country / City</label>
              <input
                className="input"
                value={editing.country}
                onChange={(e) => setEditing({ ...editing, country: e.target.value })}
              />
            </div>
            <div className="form-field full">
              <label className="form-label">Primary API Interest</label>
              <select
                className="select"
                value={editing.primaryApiInterest}
                onChange={(e) => setEditing({ ...editing, primaryApiInterest: e.target.value })}
              >
                {CENTURY_APIS.map((api) => (
                  <option key={api} value={api}>
                    {api}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">GMP Audit Status</label>
              <select
                className="select"
                value={editing.gmpAuditStatus}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    gmpAuditStatus: e.target.value as Account['gmpAuditStatus'],
                  })
                }
              >
                <option value="Approved">Approved</option>
                <option value="Audit Scheduled">Audit Scheduled</option>
                <option value="Re-qualification Due">Re-qualification Due</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Annual Potential (USD)</label>
              <input
                type="number"
                min={0}
                step={10000}
                className="input"
                value={editing.annualPotentialUsd}
                onChange={(e) =>
                  setEditing({ ...editing, annualPotentialUsd: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div className="form-field">
              <label className="form-label">Primary Contact</label>
              <input
                className="input"
                value={editing.contactName}
                onChange={(e) => setEditing({ ...editing, contactName: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Account Owner</label>
              <input
                className="input"
                value={editing.owner}
                onChange={(e) => setEditing({ ...editing, owner: e.target.value })}
              />
            </div>
          </form>
        )}
      </Modal>

      {/* Account 360 Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `${viewing.name} — Account 360°` : 'Account 360°'}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewing(null)}>
            Close
          </button>
        }
      >
        {viewing && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: 12,
                background: 'var(--bg-subtle)',
                borderRadius: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Building2 size={20} color="var(--brand-primary)" />
                <div>
                  <div style={{ fontWeight: 600 }}>{viewing.country}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {viewing.contactName} ({viewing.contactEmail || 'demo@centurypharma.example'})
                  </div>
                </div>
              </div>
              <Badge tone={statusTone(viewing.gmpAuditStatus)}>{viewing.gmpAuditStatus}</Badge>
            </div>

            <div>
              <div className="form-label" style={{ marginBottom: 6 }}>
                Linked Opportunities (
                {state.opportunities.filter((o) => o.accountName === viewing.name).length})
              </div>
              {state.opportunities
                .filter((o) => o.accountName === viewing.name)
                .map((o) => (
                  <div
                    key={o.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: '1px solid var(--border-subtle)',
                      fontSize: 13,
                    }}
                  >
                    <span>{o.title}</span>
                    <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <Badge tone={statusTone(o.stage)}>{o.stage}</Badge>
                      <strong className="tabular">{formatCurrencyUsd(o.valueUsd)}</strong>
                    </span>
                  </div>
                ))}
            </div>

            <div>
              <div className="form-label" style={{ marginBottom: 6 }}>
                Samples & Batch COAs
              </div>
              {state.samples
                .filter((s) => s.accountName === viewing.name)
                .map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '6px 0',
                      fontSize: 12.5,
                    }}
                  >
                    <span>
                      {s.apiProduct.split(' ')[0]} ({s.quantity}) —{' '}
                      <span className="mono">{s.batchNumber}</span>
                    </span>
                    <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                  </div>
                ))}
              {state.coas
                .filter((c) => c.accountName === viewing.name)
                .map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '6px 0',
                      fontSize: 12.5,
                    }}
                  >
                    <span>
                      <span className="mono">{c.docNumber}</span> • {c.dossierRef}
                    </span>
                    <Badge tone={statusTone(c.status)}>{c.status}</Badge>
                  </div>
                ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
