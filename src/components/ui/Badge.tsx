import React from 'react';

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export const Badge: React.FC<{
  tone?: BadgeTone;
  children: React.ReactNode;
}> = ({ tone = 'neutral', children }) => {
  return <span className={`badge badge-${tone}`}>{children}</span>;
};

export function statusTone(status: string): BadgeTone {
  switch (status) {
    case 'Approved':
    case 'Qualified':
    case 'Converted':
    case 'Closed Won':
    case 'Completed':
    case 'QA Cleared':
    case 'Delivered':
    case 'Verified':
    case 'Valid':
    case 'Closed':
    case 'Active':
    case 'QC Release':
      return 'success';
    case 'Audit Scheduled':
    case 'Technical Eval':
    case 'Sample Eval':
    case 'Commercial Quote':
    case 'Negotiation':
    case 'RM Approved':
    case 'Dispatched':
    case 'Batch Allocated':
    case 'Expiring Soon':
    case 'In Investigation':
    case 'Action Plan':
    case 'Attached':
    case 'On Field Tour':
    case 'Audit Duty':
      return 'info';
    case 'Re-qualification Due':
    case 'Requested':
    case 'Pending QC':
    case 'Rescheduled':
    case 'PO Received':
    case 'Major':
    case 'Contacted':
    case 'DMF / Tech Dossier':
      return 'warning';
    case 'Rejected':
    case 'Closed Lost':
    case 'On Hold':
    case 'Expired':
    case 'Critical':
    case 'Open':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function formatCurrencyUsd(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (amount >= 1_000) {
    return `$${Math.round(amount / 1_000)}k`;
  }
  return `$${amount.toLocaleString()}`;
}

export function formatFullUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}
