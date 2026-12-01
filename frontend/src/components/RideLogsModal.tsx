import React, { useEffect, useState } from 'react';
import { X, History } from 'lucide-react';
import api from '../api/axios';
import type { RideLog } from '../types';
import { StatusBadge } from './StatusBadge';

interface RideLogsModalProps {
  rideId: number | null;
  onClose: () => void;
}

export const RideLogsModal: React.FC<RideLogsModalProps> = ({ rideId, onClose }) => {
  const [logs, setLogs] = useState<RideLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!rideId) return;

    const fetchLogs = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/rides/${rideId}/logs`);
        setLogs(res.data.data || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load audit logs');
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [rideId]);

  if (!rideId) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <History className="w-5 h-5 text-amber-500" />
            <span>Audit Trail — Ride #{rideId}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-96 overflow-y-auto">
          {loading && <p className="text-sm text-slate-500">Loading logs...</p>}
          {error && <p className="text-sm text-rose-600">{error}</p>}

          {!loading && !error && logs.length === 0 && (
            <p className="text-sm text-slate-500">No logs recorded yet.</p>
          )}

          <div className="space-y-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {log.from_status ? (
                      <>
                        <StatusBadge status={log.from_status} />
                        <span className="text-slate-400 text-xs">→</span>
                      </>
                    ) : (
                      <span className="text-xs font-medium text-slate-500">Created →</span>
                    )}
                    <StatusBadge status={log.to_status} />
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5">
                    By <span className="font-semibold">{log.changed_by_name}</span> (
                    {log.changed_by_role})
                  </p>
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap">
                  {new Date(log.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};