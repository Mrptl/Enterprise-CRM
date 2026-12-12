import React, { useMemo, useState } from 'react';
import { Check, FlaskConical, Plus, ShieldCheck, Truck, XCircle } from 'lucide-react';
import { CENTURY_APIS } from '../data/demoData';
import { useCrm } from '../context/CrmContext';
import { SampleRequest } from '../types/crm';
import { Badge, statusTone } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

export const SamplesPage: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { state, roleDef, upsertSample } = useCrm();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [creating, setCreating] = useState<SampleRequest | null>(null);

  const p = roleDef.permissions;

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return state.samples.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.accountName.toLowerCase().includes(q) ||
        s.apiProduct.toLowerCase().includes(q) ||
        s.batchNumber.toLowerCase().includes(q)
      );
    });
  }, [state.samples, statusFilter, globalSearch]);

  const openCreate = () => {
    const acc = state.accounts[0];
    setCreating({
      id: `SMP-${Math.floor(510 + Math.random() * 480)}`,
      accountId: acc?.id ?? 'ACC-101',
      accountName: acc?.name ?? 'MedVantage Formulations Ltd',
      region: acc?.region ?? 'India West',
      apiProduct: CENTURY_APIS[0],
      batchNumber: 'CP-ATO-2612A',
      quantity: '1.0 kg',
      purpose: 'Formulation R&D',
      coaStatus: 'Pending QC',
      status: 'Requested',
      requestedBy: roleDef.personaName,
      requestedDate: '2026-12-11',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creating) return;
    upsertSample(creating);
    setCreating(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">API Sample Requests & Approvals</h1>
          <p className="page-subtitle">
            Role-gated workflow: Request → RM Approval → QA Clearance & COA Verification → Dispatch.
          </p>
        </div>
        <div className="page-actions">
          {p.requestSamples && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={15} />
              Request API Sample
            </button>
          )}
        </div>
      </div>

      <div className="notice-banner">
        <FlaskConical size={16} />
        <span>
          Active role <strong>{roleDef.label}</strong>:{' '}
          {p.approveSamplesRM && 'Can grant RM Approval & Dispatch • '}
          {p.clearSamplesQA && 'Can grant QA Clearance & Verify COA • '}
          {p.requestSamples && 'Can submit new Sample Requests'}
          {!p.approveSamplesRM && !p.clearSamplesQA && 'Approval buttons are restricted to Managers & QA.'}
        </span>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Sample Stages</option>
              <option value="Requested">Requested</option>
              <option value="RM Approved">RM Approved</option>
              <option value="QA Cleared">QA Cleared</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Delivered">Delivered</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            {filtered.length} sample request(s)
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sample ID & Batch</th>
                <th>Customer Account</th>
                <th>API Product & Qty</th>
                <th>Purpose</th>
                <th>COA Status</th>
                <th>Workflow Status</th>
                <th style={{ textAlign: 'right' }}>Workflow Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="mono" style={{ fontWeight: 600, fontSize: 12.5 }}>
                      {s.id}
                    </div>
                    <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {s.batchNumber}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{s.accountName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      Req by {s.requestedBy} ({s.requestedDate})
                    </div>
                  </td>
                  <td>
                    <div>{s.apiProduct}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--brand-primary)' }}>
                      {s.quantity}
                    </div>
                  </td>
                  <td>{s.purpose}</td>
                  <td>
                    <Badge tone={statusTone(s.coaStatus)}>{s.coaStatus}</Badge>
                  </td>
                  <td>
                    <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                    {s.trackingCode && (
                      <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                        AWB: {s.trackingCode}
                      </div>
                    )}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      {s.status === 'Requested' && p.approveSamplesRM && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => upsertSample({ ...s, status: 'RM Approved' })}
                        >
                          <Check size={13} /> RM Approve
                        </button>
                      )}
                      {s.status === 'RM Approved' && p.clearSamplesQA && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            upsertSample({ ...s, status: 'QA Cleared', coaStatus: 'Verified' })
                          }
                        >
                          <ShieldCheck size={13} /> QA Clear
                        </button>
                      )}
                      {s.status === 'QA Cleared' && p.dispatchSamples && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            upsertSample({
                              ...s,
                              status: 'Dispatched',
                              trackingCode: `BDX-${Math.floor(8800000 + Math.random() * 999999)}`,
                            })
                          }
                        >
                          <Truck size={13} /> Dispatch
                        </button>
                      )}
                      {s.status === 'Dispatched' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => upsertSample({ ...s, status: 'Delivered' })}
                        >
                          Mark Delivered
                        </button>
                      )}
                      {(s.status === 'Requested' || s.status === 'RM Approved') &&
                        (p.approveSamplesRM || p.clearSamplesQA) && (
                          <button
                            type="button"
                            className="btn btn-danger-soft btn-sm"
                            onClick={() => upsertSample({ ...s, status: 'Rejected' })}
                            title="Reject Sample Request"
                          >
                            <XCircle size={13} />
                          </button>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(creating)}
        onClose={() => setCreating(null)}
        title="New API Sample Request"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setCreating(null)}>
              Cancel
            </button>
            <button type="submit" form="sample-form" className="btn btn-primary">
              Submit Request
            </button>
          </>
        }
      >
        {creating && (
          <form id="sample-form" onSubmit={handleSave} className="form-grid">
            <div className="form-field full">
              <label className="form-label">Customer Account</label>
              <select
                className="select"
                value={creating.accountId}
                onChange={(e) => {
                  const acc = state.accounts.find((a) => a.id === e.target.value);
                  setCreating({
                    ...creating,
                    accountId: e.target.value,
                    accountName: acc?.name ?? creating.accountName,
                    region: acc?.region ?? creating.region,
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
            <div className="form-field full">
              <label className="form-label">API Product</label>
              <select
                className="select"
                value={creating.apiProduct}
                onChange={(e) => setCreating({ ...creating, apiProduct: e.target.value })}
              >
                {CENTURY_APIS.map((api) => (
                  <option key={api} value={api}>
                    {api}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Batch Number</label>
              <input
                required
                className="input mono"
                value={creating.batchNumber}
                onChange={(e) => setCreating({ ...creating, batchNumber: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Quantity</label>
              <input
                required
                className="input"
                placeholder="e.g., 500 g or 2.0 kg"
                value={creating.quantity}
                onChange={(e) => setCreating({ ...creating, quantity: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Purpose</label>
              <select
                className="select"
                value={creating.purpose}
                onChange={(e) =>
                  setCreating({
                    ...creating,
                    purpose: e.target.value as SampleRequest['purpose'],
                  })
                }
              >
                <option value="Formulation R&D">Formulation R&D</option>
                <option value="Stability Batch">Stability Batch</option>
                <option value="Regulatory Filing">Regulatory Filing</option>
                <option value="Impurity Profiling">Impurity Profiling</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">COA Attachment</label>
              <select
                className="select"
                value={creating.coaStatus}
                onChange={(e) =>
                  setCreating({
                    ...creating,
                    coaStatus: e.target.value as SampleRequest['coaStatus'],
                  })
                }
              >
                <option value="Pending QC">Pending QC</option>
                <option value="Attached">Attached</option>
              </select>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
