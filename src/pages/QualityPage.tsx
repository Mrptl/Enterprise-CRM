import React, { useMemo, useState } from 'react';
import { FileCheck2, Plus, ShieldAlert } from 'lucide-react';
import { CENTURY_APIS } from '../data/demoData';
import { useCrm } from '../context/CrmContext';
import { CapaRecord, CapaSeverity, CapaStatus, CoaDocument, CoaStatus } from '../types/crm';
import { Badge, statusTone } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

export const QualityPage: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { state, roleDef, upsertCoa, upsertCapa } = useCrm();
  const [tab, setTab] = useState<'coa' | 'capa'>('coa');
  const [newCoa, setNewCoa] = useState<CoaDocument | null>(null);
  const [newCapa, setNewCapa] = useState<CapaRecord | null>(null);

  const canManageCoas = roleDef.permissions.manageCoas;
  const canCreateCapa = roleDef.permissions.createCapa;
  const canCloseCapa = roleDef.permissions.closeCapa;

  const filteredCoas = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return state.coas.filter(
      (c) =>
        !q ||
        c.docNumber.toLowerCase().includes(q) ||
        c.apiProduct.toLowerCase().includes(q) ||
        c.batchNumber.toLowerCase().includes(q) ||
        c.accountName.toLowerCase().includes(q)
    );
  }, [state.coas, globalSearch]);

  const filteredCapas = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return state.capas.filter(
      (c) =>
        !q ||
        c.capaCode.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.linkedAccount.toLowerCase().includes(q) ||
        c.apiProduct.toLowerCase().includes(q)
    );
  }, [state.capas, globalSearch]);

  const openCreateCoa = () => {
    setNewCoa({
      id: `COA-${Math.floor(710 + Math.random() * 280)}`,
      docNumber: `COA-2026-${Math.floor(1210 + Math.random() * 700)}`,
      apiProduct: CENTURY_APIS[0],
      batchNumber: 'CP-ATO-2612A',
      dossierRef: 'USDMF-034112 / CEP-2021-108',
      accountName: state.accounts[0]?.name ?? 'MedVantage Formulations Ltd',
      issueDate: '2026-12-11',
      expiryDate: '2027-12-10',
      status: 'Valid',
      reviewer: roleDef.personaName,
    });
  };

  const openCreateCapa = () => {
    setNewCapa({
      id: `CAPA-${Math.floor(810 + Math.random() * 180)}`,
      capaCode: `CAPA-26-${Math.floor(25 + Math.random() * 70)}`,
      title: '',
      category: 'Customer Complaint',
      linkedAccount: state.accounts[0]?.name ?? 'MedVantage Formulations Ltd',
      apiProduct: CENTURY_APIS[0],
      severity: 'Major',
      status: 'Open',
      owner: 'Dr. Kavita Iyer',
      dueDate: '2026-12-30',
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Quality & Regulatory Affairs</h1>
          <p className="page-subtitle">
            Manage Certificates of Analysis (COA), USDMF/CEP references, and CAPA quality actions.
          </p>
        </div>
        <div className="page-actions">
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${tab === 'coa' ? 'active' : ''}`}
              onClick={() => setTab('coa')}
            >
              <FileCheck2 size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
              COA & Regulatory ({state.coas.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'capa' ? 'active' : ''}`}
              onClick={() => setTab('capa')}
            >
              <ShieldAlert size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
              Quality Actions / CAPA ({state.capas.length})
            </button>
          </div>
          {tab === 'coa' && canManageCoas && (
            <button type="button" className="btn btn-primary" onClick={openCreateCoa}>
              <Plus size={15} /> Issue COA
            </button>
          )}
          {tab === 'capa' && canCreateCapa && (
            <button type="button" className="btn btn-primary" onClick={openCreateCapa}>
              <Plus size={15} /> Log CAPA
            </button>
          )}
        </div>
      </div>

      {!canManageCoas && (
        <div className="notice-banner">
          COA issuance/renewal and CAPA closure require the <strong>Quality & Regulatory</strong>{' '}
          role. Commercial roles can inspect COA status and submit new CAPA observations.
        </div>
      )}

      {tab === 'coa' ? (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>COA & Batch</th>
                  <th>API Molecule</th>
                  <th>Dossier Ref</th>
                  <th>Customer Account</th>
                  <th>Issue / Expiry</th>
                  <th>Status</th>
                  {canManageCoas && <th style={{ textAlign: 'right' }}>QA Action</th>}
                </tr>
              </thead>
              <tbody>
                {filteredCoas.map((coa) => (
                  <tr key={coa.id}>
                    <td>
                      <div className="mono" style={{ fontWeight: 600 }}>
                        {coa.docNumber}
                      </div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {coa.batchNumber}
                      </div>
                    </td>
                    <td>{coa.apiProduct}</td>
                    <td className="mono" style={{ fontSize: 12 }}>
                      {coa.dossierRef}
                    </td>
                    <td>{coa.accountName}</td>
                    <td className="mono" style={{ fontSize: 12 }}>
                      <div>{coa.issueDate}</div>
                      <div style={{ color: 'var(--text-muted)' }}>Exp: {coa.expiryDate}</div>
                    </td>
                    <td>
                      {canManageCoas ? (
                        <select
                          className="select"
                          style={{ padding: '4px 8px', fontSize: 12 }}
                          value={coa.status}
                          onChange={(e) =>
                            upsertCoa({ ...coa, status: e.target.value as CoaStatus })
                          }
                        >
                          <option value="Valid">Valid</option>
                          <option value="Expiring Soon">Expiring Soon</option>
                          <option value="Pending QC">Pending QC</option>
                          <option value="Expired">Expired</option>
                        </select>
                      ) : (
                        <Badge tone={statusTone(coa.status)}>{coa.status}</Badge>
                      )}
                    </td>
                    {canManageCoas && (
                      <td style={{ textAlign: 'right' }}>
                        {coa.status !== 'Valid' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() =>
                              upsertCoa({
                                ...coa,
                                status: 'Valid',
                                issueDate: '2026-12-11',
                                expiryDate: '2027-12-10',
                                reviewer: roleDef.personaName,
                              })
                            }
                          >
                            Verify & Renew
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>CAPA Code</th>
                  <th>Title & Category</th>
                  <th>Account & API</th>
                  <th>Severity</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  {canCloseCapa && <th style={{ textAlign: 'right' }}>QA Control</th>}
                </tr>
              </thead>
              <tbody>
                {filteredCapas.map((capa) => (
                  <tr key={capa.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      {capa.capaCode}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{capa.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {capa.category} • Owner: {capa.owner}
                      </div>
                    </td>
                    <td>
                      <div>{capa.linkedAccount}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {capa.apiProduct}
                      </div>
                    </td>
                    <td>
                      <Badge tone={statusTone(capa.severity)}>{capa.severity}</Badge>
                    </td>
                    <td className="mono" style={{ fontSize: 12 }}>
                      {capa.dueDate}
                    </td>
                    <td>
                      {canCloseCapa ? (
                        <select
                          className="select"
                          style={{ padding: '4px 8px', fontSize: 12 }}
                          value={capa.status}
                          onChange={(e) =>
                            upsertCapa({ ...capa, status: e.target.value as CapaStatus })
                          }
                        >
                          <option value="Open">Open</option>
                          <option value="In Investigation">In Investigation</option>
                          <option value="Action Plan">Action Plan</option>
                          <option value="Closed">Closed</option>
                        </select>
                      ) : (
                        <Badge tone={statusTone(capa.status)}>{capa.status}</Badge>
                      )}
                    </td>
                    {canCloseCapa && (
                      <td style={{ textAlign: 'right' }}>
                        {capa.status !== 'Closed' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => upsertCapa({ ...capa, status: 'Closed' })}
                          >
                            Close CAPA
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Issue COA Modal */}
      <Modal
        open={Boolean(newCoa)}
        onClose={() => setNewCoa(null)}
        title="Issue Batch Certificate of Analysis (COA)"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setNewCoa(null)}>
              Cancel
            </button>
            <button type="submit" form="coa-form" className="btn btn-primary">
              Issue COA
            </button>
          </>
        }
      >
        {newCoa && (
          <form
            id="coa-form"
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              upsertCoa(newCoa);
              setNewCoa(null);
            }}
          >
            <div className="form-field">
              <label className="form-label">COA Document #</label>
              <input
                required
                className="input mono"
                value={newCoa.docNumber}
                onChange={(e) => setNewCoa({ ...newCoa, docNumber: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Batch Number</label>
              <input
                required
                className="input mono"
                value={newCoa.batchNumber}
                onChange={(e) => setNewCoa({ ...newCoa, batchNumber: e.target.value })}
              />
            </div>
            <div className="form-field full">
              <label className="form-label">API Product</label>
              <select
                className="select"
                value={newCoa.apiProduct}
                onChange={(e) => setNewCoa({ ...newCoa, apiProduct: e.target.value })}
              >
                {CENTURY_APIS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Customer Account</label>
              <select
                className="select"
                value={newCoa.accountName}
                onChange={(e) => setNewCoa({ ...newCoa, accountName: e.target.value })}
              >
                {state.accounts.map((a) => (
                  <option key={a.id} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">DMF / CEP Reference</label>
              <input
                className="input mono"
                value={newCoa.dossierRef}
                onChange={(e) => setNewCoa({ ...newCoa, dossierRef: e.target.value })}
              />
            </div>
          </form>
        )}
      </Modal>

      {/* Create CAPA Modal */}
      <Modal
        open={Boolean(newCapa)}
        onClose={() => setNewCapa(null)}
        title="Initiate Quality Action / CAPA"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setNewCapa(null)}>
              Cancel
            </button>
            <button type="submit" form="capa-form" className="btn btn-primary">
              Create CAPA
            </button>
          </>
        }
      >
        {newCapa && (
          <form
            id="capa-form"
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCapa.title.trim()) return;
              upsertCapa(newCapa);
              setNewCapa(null);
            }}
          >
            <div className="form-field full">
              <label className="form-label">CAPA Title / Deviation Summary</label>
              <input
                required
                className="input"
                value={newCapa.title}
                onChange={(e) => setNewCapa({ ...newCapa, title: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Category</label>
              <select
                className="select"
                value={newCapa.category}
                onChange={(e) =>
                  setNewCapa({ ...newCapa, category: e.target.value as CapaRecord['category'] })
                }
              >
                <option value="Customer Complaint">Customer Complaint</option>
                <option value="Batch Deviation">Batch Deviation</option>
                <option value="Audit Observation">Audit Observation</option>
                <option value="Stability OOS">Stability OOS</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Severity</label>
              <select
                className="select"
                value={newCapa.severity}
                onChange={(e) =>
                  setNewCapa({ ...newCapa, severity: e.target.value as CapaSeverity })
                }
              >
                <option value="Minor">Minor</option>
                <option value="Major">Major</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Linked Account</label>
              <select
                className="select"
                value={newCapa.linkedAccount}
                onChange={(e) => setNewCapa({ ...newCapa, linkedAccount: e.target.value })}
              >
                {state.accounts.map((a) => (
                  <option key={a.id} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Target Due Date</label>
              <input
                type="date"
                className="input"
                value={newCapa.dueDate}
                onChange={(e) => setNewCapa({ ...newCapa, dueDate: e.target.value })}
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
