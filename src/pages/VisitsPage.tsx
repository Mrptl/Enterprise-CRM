import React, { useMemo, useState } from 'react';
import { CalendarCheck2, CheckCircle2, Plus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { Visit, VisitStatus } from '../types/crm';
import { Badge, statusTone } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

export const VisitsPage: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { state, roleDef, upsertVisit } = useCrm();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [editing, setEditing] = useState<Visit | null>(null);

  const canLog = roleDef.permissions.logVisits;

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return state.visits.filter((v) => {
      if (statusFilter !== 'ALL' && v.status !== statusFilter) return false;
      if (!q) return true;
      return (
        v.accountName.toLowerCase().includes(q) ||
        v.representative.toLowerCase().includes(q) ||
        v.visitType.toLowerCase().includes(q)
      );
    });
  }, [state.visits, statusFilter, globalSearch]);

  const openCreate = () => {
    const acc = state.accounts[0];
    setEditing({
      id: `VIS-${Math.floor(410 + Math.random() * 580)}`,
      accountId: acc?.id ?? 'ACC-101',
      accountName: acc?.name ?? 'MedVantage Formulations Ltd',
      region: acc?.region ?? 'India West',
      visitType: 'Plant Tech Review',
      scheduledDate: '2026-12-12',
      scheduledTime: '11:00 AM',
      representative: roleDef.personaName,
      status: 'Scheduled',
      notes: '',
      nextAction: '',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    upsertVisit(editing);
    setEditing(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Field & Customer Visits</h1>
          <p className="page-subtitle">
            Schedule technical reviews, GMP audit preps, and commercial customer check-ins.
          </p>
        </div>
        <div className="page-actions">
          {canLog && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={15} />
              Schedule Visit
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Visit Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Rescheduled">Rescheduled</option>
            </select>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            {filtered.length} visit record(s)
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Account</th>
                <th>Visit Type</th>
                <th>Representative</th>
                <th>Notes & Next Action</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((visit) => (
                <tr key={visit.id}>
                  <td>
                    <div className="mono" style={{ fontWeight: 600, fontSize: 12.5 }}>
                      {visit.scheduledDate}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {visit.scheduledTime}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{visit.accountName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{visit.region}</div>
                  </td>
                  <td>{visit.visitType}</td>
                  <td>{visit.representative}</td>
                  <td style={{ maxWidth: 280 }}>
                    <div>{visit.notes}</div>
                    {visit.nextAction && (
                      <div style={{ fontSize: 11.5, color: 'var(--brand-primary)', marginTop: 2 }}>
                        Next: {visit.nextAction}
                      </div>
                    )}
                  </td>
                  <td>
                    <Badge tone={statusTone(visit.status)}>{visit.status}</Badge>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    {canLog && visit.status !== 'Completed' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => upsertVisit({ ...visit, status: 'Completed' })}
                      >
                        <CheckCircle2 size={13} /> Complete
                      </button>
                    )}
                    {canLog && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setEditing({ ...visit })}
                      >
                        <CalendarCheck2 size={14} /> Edit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Schedule / Update Field Visit"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" form="visit-form" className="btn btn-primary">
              Save Visit
            </button>
          </>
        }
      >
        {editing && (
          <form id="visit-form" onSubmit={handleSave} className="form-grid">
            <div className="form-field full">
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
              <label className="form-label">Visit Type</label>
              <select
                className="select"
                value={editing.visitType}
                onChange={(e) =>
                  setEditing({ ...editing, visitType: e.target.value as Visit['visitType'] })
                }
              >
                <option value="Plant Tech Review">Plant Tech Review</option>
                <option value="Commercial Negotiation">Commercial Negotiation</option>
                <option value="GMP Audit Prep">GMP Audit Prep</option>
                <option value="Sample Follow-up">Sample Follow-up</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Status</label>
              <select
                className="select"
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as VisitStatus })
                }
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Rescheduled">Rescheduled</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Date</label>
              <input
                type="date"
                className="input"
                value={editing.scheduledDate}
                onChange={(e) => setEditing({ ...editing, scheduledDate: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Time</label>
              <input
                className="input"
                value={editing.scheduledTime}
                onChange={(e) => setEditing({ ...editing, scheduledTime: e.target.value })}
              />
            </div>
            <div className="form-field full">
              <label className="form-label">Visit Objective / Notes</label>
              <textarea
                className="textarea"
                value={editing.notes}
                onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
              />
            </div>
            <div className="form-field full">
              <label className="form-label">Next Action</label>
              <input
                className="input"
                value={editing.nextAction}
                onChange={(e) => setEditing({ ...editing, nextAction: e.target.value })}
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
