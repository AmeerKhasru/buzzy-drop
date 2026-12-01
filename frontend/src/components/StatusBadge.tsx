import React from 'react';
import type { DriverAvailabilityStatus, RideStatus } from '../types';

type CombinedStatus = RideStatus | DriverAvailabilityStatus;

const STATUS_STYLES: Record<CombinedStatus, string> = {
  requested: 'bg-amber-100 text-amber-800 border-amber-200',
  assigned: 'bg-blue-100 text-blue-800 border-blue-200',
  in_transit: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
  available: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  offline: 'bg-slate-200 text-slate-700 border-slate-300',
};

export const StatusBadge: React.FC<{ status: CombinedStatus }> = ({ status }) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
        STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {status.replace('_', ' ')}
    </span>
  );
};