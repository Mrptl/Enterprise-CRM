import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { CENTURY_APIS } from '../data/demoData';
import { useCrm } from '../context/CrmContext';
import { Order, OrderStatus } from '../types/crm';
import { Badge, formatFullUsd, statusTone } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

const ORDER_STATUSES: OrderStatus[] = [
  'PO Received',
  'Batch Allocated',
  'QC Release',
  'Dispatched',
  'Delivered',
  'On Hold',
];

export const OrdersPage: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { state, roleDef, upsertOrder } = useCrm();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [creating, setCreating] = useState<Order | null>(null);

  const canManage = roleDef.permissions.manageOrders;
  const canReleaseQc = roleDef.permissions.manageCoas || roleDef.permissions.manageOrders;

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.poNumber.toLowerCase().includes(q) ||
        o.accountName.toLowerCase().includes(q) ||
        o.apiProduct.toLowerCase().includes(q) ||
        o.batchNumber.toLowerCase().includes(q)
      );
    });
  }, [state.orders, statusFilter, globalSearch]);

  const openCreate = () => {
    const acc = state.accounts[0];
    setCreating({
      id: `ORD-${Math.floor(610 + Math.random() * 380)}`,
      poNumber: `PO-CP-2026-${Math.floor(100 + Math.random() * 899)}`,
      accountId: acc?.id ?? 'ACC-101',
      accountName: acc?.name ?? 'MedVantage Formulations Ltd',
      region: acc?.region ?? 'India West',
      apiProduct: CENTURY_APIS[0],
      batchNumber: 'CP-ATO-2612B',
      quantityKg: 500,
      totalValueUsd: 135000,
      status: 'PO Received',
      orderDate: '2026-12-11',
      targetDelivery: '2026-12-28',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creating) return;
    upsertOrder(creating);
    setCreating(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Commercial Order Tracking</h1>
          <p className="page-subtitle">
            Track commercial API purchase orders from batch allocation and QC release to delivery.
          </p>
        </div>
        <div className="page-actions">
          {canManage && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={15} />
              Log Commercial PO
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
              <option value="ALL">All Order Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <span className="tabular" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            Total Order Value:{' '}
            <strong>
              {formatFullUsd(filtered.reduce((sum, o) => sum + o.totalValueUsd, 0))}
            </strong>
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>PO & Order ID</th>
                <th>Customer Account</th>
                <th>API & Batch</th>
                <th>Quantity</th>
                <th>Order Value</th>
                <th>Target Delivery</th>
                <th>Fulfillment Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ord) => (
                <tr key={ord.id}>
                  <td>
                    <div className="mono" style={{ fontWeight: 600 }}>
                      {ord.poNumber}
                    </div>
                    <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {ord.id} • {ord.orderDate}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{ord.accountName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{ord.region}</div>
                  </td>
                  <td>
                    <div>{ord.apiProduct}</div>
                    <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      Batch: {ord.batchNumber}
                    </div>
                  </td>
                  <td className="tabular">{ord.quantityKg.toLocaleString()} kg</td>
                  <td className="tabular" style={{ fontWeight: 600 }}>
                    {formatFullUsd(ord.totalValueUsd)}
                  </td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    {ord.targetDelivery}
                  </td>
                  <td>
                    {canReleaseQc ? (
                      <select
                        className="select"
                        style={{ padding: '4px 8px', fontSize: 12 }}
                        value={ord.status}
                        onChange={(e) =>
                          upsertOrder({ ...ord, status: e.target.value as OrderStatus })
                        }
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Badge tone={statusTone(ord.status)}>{ord.status}</Badge>
                    )}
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
        title="Log Commercial API Order"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setCreating(null)}>
              Cancel
            </button>
            <button type="submit" form="order-form" className="btn btn-primary">
              Create Order
            </button>
          </>
        }
      >
        {creating && (
          <form id="order-form" onSubmit={handleSave} className="form-grid">
            <div className="form-field">
              <label className="form-label">PO Number</label>
              <input
                required
                className="input mono"
                value={creating.poNumber}
                onChange={(e) => setCreating({ ...creating, poNumber: e.target.value })}
              />
            </div>
            <div className="form-field">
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
              <label className="form-label">Quantity (kg)</label>
              <input
                type="number"
                min={1}
                className="input"
                value={creating.quantityKg}
                onChange={(e) =>
                  setCreating({ ...creating, quantityKg: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div className="form-field">
              <label className="form-label">Total Value (USD)</label>
              <input
                type="number"
                min={0}
                step={1000}
                className="input"
                value={creating.totalValueUsd}
                onChange={(e) =>
                  setCreating({ ...creating, totalValueUsd: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div className="form-field">
              <label className="form-label">Target Delivery</label>
              <input
                type="date"
                className="input"
                value={creating.targetDelivery}
                onChange={(e) => setCreating({ ...creating, targetDelivery: e.target.value })}
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
