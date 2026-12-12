import React, { useMemo, useState } from 'react';
import { ArrowRightCircle, Pencil, Plus } from 'lucide-react';
import { CENTURY_APIS } from '../data/demoData';
import { useCrm } from '../context/CrmContext';
import { Lead, LeadStatus, RegionName } from '../types/crm';
import { Badge, statusTone } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Technical Eval',
  'Qualified',
  'Converted',
];

const REGIONS: RegionName[] = [
  'India West',
  'India South',
  'Europe & UK',
  'LATAM & MENA',
  'North America',
];

export const LeadsPage: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { state, roleDef, upsertLead, convertLeadToOpportunity } = useCrm();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [localSearch, setLocalSearch] = useState('');
  const [editing, setEditing] = useState<Lead | null>(null);
  const [isNew, setIsNew] = useState(false);

  const canManage = roleDef.permissions.manageLeads;

  const filtered = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return state.leads.filter((lead) => {
      if (statusFilter !== 'ALL' && lead.status !== statusFilter) return false;
      if (!q) return true;
      return (
        lead.companyName.toLowerCase().includes(q) ||
        lead.contactName.toLowerCase().includes(q) ||
        lead.apiProduct.toLowerCase().includes(q) ||
        lead.source.toLowerCase().includes(q)
      );
    });
  }, [state.leads, statusFilter, localSearch, globalSearch]);

  const openCreate = () => {
    setIsNew(true);
    setEditing({
      id: `LEAD-${Math.floor(210 + Math.random() * 780)}`,
      companyName: '',
      contactName: '',
      email: '',
      source: 'Inbound Web',
      region: 'India West',
      apiProduct: CENTURY_APIS[0],
      estimatedVolumeKg: 500,
      status: 'New',
      assignedTo: roleDef.personaName,
      createdAt: '2026-12-11',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.companyName.trim()) return;
    upsertLead(editing);
    setEditing(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">API Leads & Trade Inquiries</h1>
          <p className="page-subtitle">
            Track CPHI, DCAT, and inbound formulation inquiries through technical qualification.
          </p>
        </div>
        <div className="page-actions">
          {canManage && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={15} />
              Add Lead
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <input
              type="search"
              className="input"
              placeholder="Search company, contact, API..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              style={{ minWidth: 220 }}
            />
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            {filtered.length} lead(s)
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company & Contact</th>
                <th>Source</th>
                <th>Region</th>
                <th>API Molecule</th>
                <th>Est. Volume</th>
                <th>Status</th>
                <th>Owner</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-state">
                    No leads match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{lead.companyName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {lead.contactName} • {lead.email}
                      </div>
                    </td>
                    <td>{lead.source}</td>
                    <td>{lead.region}</td>
                    <td style={{ maxWidth: 210 }}>{lead.apiProduct}</td>
                    <td className="tabular">{lead.estimatedVolumeKg.toLocaleString()} kg</td>
                    <td>
                      {canManage && lead.status !== 'Converted' ? (
                        <select
                          className="select"
                          style={{ padding: '4px 8px', fontSize: 12 }}
                          value={lead.status}
                          onChange={(e) =>
                            upsertLead({ ...lead, status: e.target.value as LeadStatus })
                          }
                        >
                          {LEAD_STATUSES.filter((s) => s !== 'Converted').map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Badge tone={statusTone(lead.status)}>{lead.status}</Badge>
                      )}
                    </td>
                    <td>{lead.assignedTo}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {canManage && lead.status !== 'Converted' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => convertLeadToOpportunity(lead.id)}
                          title="Convert to Opportunity & Account"
                        >
                          <ArrowRightCircle size={13} /> Convert
                        </button>
                      )}
                      {canManage && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setIsNew(false);
                            setEditing({ ...lead });
                          }}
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

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'Create New Lead' : `Edit Lead — ${editing?.companyName}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" form="lead-form" className="btn btn-primary">
              Save Lead
            </button>
          </>
        }
      >
        {editing && (
          <form id="lead-form" onSubmit={handleSave} className="form-grid">
            <div className="form-field full">
              <label className="form-label">Company Name</label>
              <input
                required
                className="input"
                value={editing.companyName}
                onChange={(e) => setEditing({ ...editing, companyName: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Contact Name</label>
              <input
                required
                className="input"
                value={editing.contactName}
                onChange={(e) => setEditing({ ...editing, contactName: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Email (Demo)</label>
              <input
                type="email"
                className="input"
                value={editing.email}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Source</label>
              <select
                className="select"
                value={editing.source}
                onChange={(e) =>
                  setEditing({ ...editing, source: e.target.value as Lead['source'] })
                }
              >
                <option value="CPHI Worldwide">CPHI Worldwide</option>
                <option value="DCAT Week">DCAT Week</option>
                <option value="Inbound Web">Inbound Web</option>
                <option value="Partner Referral">Partner Referral</option>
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
              <label className="form-label">Estimated Volume (kg/yr)</label>
              <input
                type="number"
                min={1}
                className="input"
                value={editing.estimatedVolumeKg}
                onChange={(e) =>
                  setEditing({ ...editing, estimatedVolumeKg: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div className="form-field">
              <label className="form-label">Assigned Owner</label>
              <input
                className="input"
                value={editing.assignedTo}
                onChange={(e) => setEditing({ ...editing, assignedTo: e.target.value })}
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
