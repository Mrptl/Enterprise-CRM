import React from 'react';
import { BarChart3, Download, ShieldCheck } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { RegionName } from '../types/crm';
import { Badge, formatCurrencyUsd, statusTone } from '../components/ui/Badge';

const REGIONS: RegionName[] = [
  'India West',
  'India South',
  'Europe & UK',
  'LATAM & MENA',
  'North America',
];

export const ReportsPage: React.FC = () => {
  const { state, roleDef } = useCrm();
  const showFinancial = roleDef.permissions.viewFinancialReports;

  const exportCsv = () => {
    const rows = [
      ['Region', 'Accounts', 'OpenOpportunities', 'PipelineUSD', 'OrdersUSD', 'Samples', 'CoaAlerts'],
      ...REGIONS.map((region) => {
        const acc = state.accounts.filter((a) => a.region === region).length;
        const opps = state.opportunities.filter(
          (o) => o.region === region && o.stage !== 'Closed Lost'
        );
        const pipe = opps.reduce((s, o) => s + o.valueUsd, 0);
        const ord = state.orders
          .filter((o) => o.region === region)
          .reduce((s, o) => s + o.totalValueUsd, 0);
        const smp = state.samples.filter((s) => s.region === region).length;
        return [
          region,
          String(acc),
          String(opps.length),
          showFinancial ? String(pipe) : 'Restricted',
          showFinancial ? String(ord) : 'Restricted',
          String(smp),
          String(state.coas.filter((c) => c.status !== 'Valid').length),
        ];
      }),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'century-pharma-crm-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Commercial & Compliance Reports</h1>
          <p className="page-subtitle">
            Cross-regional API performance, sample conversion, and GMP/CAPA readiness metrics.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-secondary" onClick={exportCsv}>
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="dashboard-grid-equal" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <BarChart3 size={16} color="var(--brand-primary)" />
              Regional Commercial Summary
            </h2>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Region</th>
                  <th>Accounts</th>
                  <th>Deals</th>
                  <th>Samples</th>
                  {showFinancial && <th>Pipeline</th>}
                  {showFinancial && <th>Booked Orders</th>}
                </tr>
              </thead>
              <tbody>
                {REGIONS.map((region) => {
                  const acc = state.accounts.filter((a) => a.region === region).length;
                  const opps = state.opportunities.filter(
                    (o) => o.region === region && o.stage !== 'Closed Lost'
                  );
                  const smp = state.samples.filter((s) => s.region === region).length;
                  const pipe = opps.reduce((s, o) => s + o.valueUsd, 0);
                  const ord = state.orders
                    .filter((o) => o.region === region)
                    .reduce((s, o) => s + o.totalValueUsd, 0);
                  return (
                    <tr key={region}>
                      <td style={{ fontWeight: 600 }}>{region}</td>
                      <td className="tabular">{acc}</td>
                      <td className="tabular">{opps.length}</td>
                      <td className="tabular">{smp}</td>
                      {showFinancial && <td className="tabular">{formatCurrencyUsd(pipe)}</td>}
                      {showFinancial && (
                        <td className="tabular" style={{ fontWeight: 600, color: 'var(--brand-primary)' }}>
                          {formatCurrencyUsd(ord)}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <ShieldCheck size={16} color="var(--brand-primary)" />
              Quality & Regulatory Compliance Snapshot
            </h2>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Valid COA Documents</span>
              <Badge tone="success">
                {state.coas.filter((c) => c.status === 'Valid').length} / {state.coas.length}
              </Badge>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Accounts GMP Approved</span>
              <Badge tone="success">
                {state.accounts.filter((a) => a.gmpAuditStatus === 'Approved').length} /{' '}
                {state.accounts.length}
              </Badge>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Samples QA Cleared or Delivered</span>
              <Badge tone="info">
                {
                  state.samples.filter((s) =>
                    ['QA Cleared', 'Dispatched', 'Delivered'].includes(s.status)
                  ).length
                }{' '}
                / {state.samples.length}
              </Badge>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Open CAPAs Requiring Closure</span>
              <Badge tone={statusTone('Open')}>
                {state.capas.filter((c) => c.status !== 'Closed').length}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
