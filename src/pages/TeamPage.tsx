import React, { useState } from 'react';
import { Pencil, Plus, ShieldCheck } from 'lucide-react';
import { ROLES } from '../config/rbac';
import { useCrm } from '../context/CrmContext';
import { RegionName, RoleId, TeamMember } from '../types/crm';
import { Badge, formatCurrencyUsd, statusTone } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

const REGIONS: Array<RegionName | 'Global'> = [
  'Global',
  'India West',
  'India South',
  'Europe & UK',
  'LATAM & MENA',
  'North America',
];

export const TeamPage: React.FC = () => {
  const { state, roleDef, upsertTeamMember } = useCrm();
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [isNew, setIsNew] = useState(false);

  const canManage = roleDef.permissions.manageTeam;

  const openCreate = () => {
    setIsNew(true);
    setEditing({
      id: `TM-${Math.floor(10 + Math.random() * 89)}`,
      name: '',
      email: '',
      roleTitle: 'Key Account Executive',
      roleId: 'field_executive',
      region: 'India West',
      territory: 'West India Formulation Cluster',
      quotaUsd: 1200000,
      achievedUsd: 0,
      activeStatus: 'Active',
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Commercial & QA Team Administration</h1>
          <p className="page-subtitle">
            Admin-provisioned employee emails, system roles, territory assignments, and quotas.
          </p>
        </div>
        <div className="page-actions">
          {canManage && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={15} /> Provision Employee
            </button>
          )}
        </div>
      </div>

      <div className="notice-banner">
        <ShieldCheck size={16} />
        <span>
          {canManage
            ? 'Admin Role Provisioning active: Assigning an email and role here automatically controls what that employee can access when they sign in or sign up.'
            : 'Role assignments are managed exclusively by the Commercial Director (Admin).'}
        </span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee & Email</th>
                <th>Assigned Role</th>
                <th>Region & Territory</th>
                <th>Quota</th>
                <th>Achieved</th>
                <th style={{ minWidth: 150 }}>Attainment</th>
                <th>Status</th>
                {canManage && <th style={{ textAlign: 'right' }}>Admin</th>}
              </tr>
            </thead>
            <tbody>
              {state.team.map((m) => {
                const pct =
                  m.quotaUsd > 0 ? Math.min(100, Math.round((m.achievedUsd / m.quotaUsd) * 100)) : 100;
                return (
                  <tr key={m.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{m.name}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {m.email ?? 'No email assigned'}
                      </div>
                    </td>
                    <td>
                      <Badge tone="info">{ROLES[m.roleId].label}</Badge>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>
                        {m.roleTitle}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{m.region}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{m.territory}</div>
                    </td>
                    <td className="tabular">
                      {m.quotaUsd > 0 ? formatCurrencyUsd(m.quotaUsd) : 'QA / Non-Quota'}
                    </td>
                    <td className="tabular" style={{ fontWeight: 600 }}>
                      {m.quotaUsd > 0 ? formatCurrencyUsd(m.achievedUsd) : '—'}
                    </td>
                    <td>
                      {m.quotaUsd > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-track">
                            <div className="progress-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="tabular" style={{ fontSize: 12, fontWeight: 600 }}>
                            {pct}%
                          </span>
                        </div>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Compliance KPI</span>
                      )}
                    </td>
                    <td>
                      <Badge tone={statusTone(m.activeStatus)}>{m.activeStatus}</Badge>
                    </td>
                    {canManage && (
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setIsNew(false);
                            setEditing({ ...m });
                          }}
                          title="Edit role, email, or quota"
                        >
                          <Pencil size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'Provision Employee Role' : `Edit ${editing?.name}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" form="team-form" className="btn btn-primary">
              Save & Sync Role
            </button>
          </>
        }
      >
        {editing && (
          <form
            id="team-form"
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              if (!editing.name.trim()) return;
              upsertTeamMember(editing);
              setEditing(null);
            }}
          >
            <div className="form-field">
              <label className="form-label">Full Name</label>
              <input
                required
                className="input"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Corporate Email</label>
              <input
                required
                type="email"
                className="input"
                placeholder="employee@centurypharma-demo.com"
                value={editing.email ?? ''}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Assigned System Role (Admin Only)</label>
              <select
                className="select"
                value={editing.roleId}
                onChange={(e) =>
                  setEditing({ ...editing, roleId: e.target.value as RoleId })
                }
              >
                {Object.values(ROLES).map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Job Title</label>
              <input
                required
                className="input"
                value={editing.roleTitle}
                onChange={(e) => setEditing({ ...editing, roleTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Region</label>
              <select
                className="select"
                value={editing.region}
                onChange={(e) =>
                  setEditing({ ...editing, region: e.target.value as TeamMember['region'] })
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
              <label className="form-label">Status</label>
              <select
                className="select"
                value={editing.activeStatus}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    activeStatus: e.target.value as TeamMember['activeStatus'],
                  })
                }
              >
                <option value="Active">Active</option>
                <option value="On Field Tour">On Field Tour</option>
                <option value="Audit Duty">Audit Duty</option>
              </select>
            </div>
            <div className="form-field full">
              <label className="form-label">Territory</label>
              <input
                className="input"
                value={editing.territory}
                onChange={(e) => setEditing({ ...editing, territory: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Annual Quota (USD)</label>
              <input
                type="number"
                min={0}
                step={50000}
                className="input"
                value={editing.quotaUsd}
                onChange={(e) => setEditing({ ...editing, quotaUsd: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Achieved (USD)</label>
              <input
                type="number"
                min={0}
                step={25000}
                className="input"
                value={editing.achievedUsd}
                onChange={(e) =>
                  setEditing({ ...editing, achievedUsd: Number(e.target.value) || 0 })
                }
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
