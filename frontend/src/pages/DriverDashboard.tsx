import React, { useEffect, useState } from 'react';
import {
  MapPin,
  RefreshCw,
  CheckCircle2,
  Navigation,
  Power,
  History,
} from 'lucide-react';
import api from '../api/axios';
import type { DriverAvailabilityStatus, Ride } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { RideLogsModal } from '../components/RideLogsModal';

export const DriverDashboard: React.FC = () => {
  const [availability, setAvailability] = useState<DriverAvailabilityStatus>('offline');
  const [openRides, setOpenRides] = useState<Ride[]>([]);
  const [myRides, setMyRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [selectedRideIdForLogs, setSelectedRideIdForLogs] = useState<number | null>(null);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [openRes, historyRes] = await Promise.all([
        api.get('/drivers/available-rides'),
        api.get('/rides/history'),
      ]);

      const fetchedOpen: Ride[] = openRes.data.data || [];
      const fetchedHistory: Ride[] = historyRes.data.data || [];

      setOpenRides(fetchedOpen);
      setMyRides(fetchedHistory);

      const activeTrip = fetchedHistory.find(
        (r) => r.status === 'assigned' || r.status === 'in_transit'
      );
      if (
        activeTrip &&
        (activeTrip.status === 'assigned' || activeTrip.status === 'in_transit')
      ) {
        setAvailability(activeTrip.status);
      }
    } catch (err) {
      console.error('Failed to load driver dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleToggleAvailability = async (nextStatus: 'available' | 'offline') => {
    try {
      const res = await api.patch('/drivers/availability', {
        availability_status: nextStatus,
      });
      setAvailability(res.data.data.availability_status);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Could not update availability');
    }
  };

  const handleAcceptRide = async (rideId: number) => {
    setActionLoadingId(rideId);
    try {
      await api.patch(`/rides/${rideId}/accept`);
      setAvailability('assigned');
      await loadDashboardData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Ride could not be accepted');
      await loadDashboardData();
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleProgressRide = async (
    ride: Ride,
    nextStatus: 'in_transit' | 'completed'
  ) => {
    setActionLoadingId(ride.id);
    try {
      await api.patch(`/rides/${ride.id}/status`, {
        status: nextStatus,
        version: ride.version,
      });
      if (nextStatus === 'completed') {
        setAvailability('available');
      } else {
        setAvailability('in_transit');
      }
      await loadDashboardData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Status update failed');
    } finally {
      setActionLoadingId(null);
    }
  };

  const activeRide = myRides.find(
    (r) => r.status === 'assigned' || r.status === 'in_transit'
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Availability Control Bar */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg font-bold text-slate-900">Driver Console</h1>
            <StatusBadge status={availability} />
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Switch to <strong>Available</strong> to accept open dispatch requests.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => handleToggleAvailability('available')}
            disabled={availability === 'available' || availability === 'assigned' || availability === 'in_transit'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40 transition cursor-pointer"
          >
            <Power className="w-4 h-4" />
            <span>Go Available</span>
          </button>

          <button
            onClick={() => handleToggleAvailability('offline')}
            disabled={availability === 'offline' || availability === 'assigned' || availability === 'in_transit'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-slate-200 hover:bg-slate-300 text-slate-800 disabled:opacity-40 transition cursor-pointer"
          >
            <span>Go Offline</span>
          </button>

          <button
            onClick={loadDashboardData}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Assigned / In-Transit Trip Banner */}
      {activeRide && (
        <div className="bg-amber-50 border-2 border-amber-400 p-6 rounded-2xl shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Active Trip • #{activeRide.id} ({activeRide.service_type})
                </span>
                <StatusBadge status={activeRide.status} />
              </div>
              <p className="text-base font-bold text-slate-900 mt-1">
                Customer: {activeRide.customer_name} • Fare: ৳{activeRide.fare}
              </p>
              <p className="text-sm text-slate-700 mt-1">
                {activeRide.pickup_location} → {activeRide.dropoff_location}
              </p>
              {activeRide.package_note && (
                <p className="text-xs text-slate-600 mt-1">Note: {activeRide.package_note}</p>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {activeRide.status === 'assigned' && (
                <button
                  onClick={() => handleProgressRide(activeRide, 'in_transit')}
                  disabled={actionLoadingId === activeRide.id}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Start Trip (In Transit)</span>
                </button>
              )}

              {activeRide.status === 'in_transit' && (
                <button
                  onClick={() => handleProgressRide(activeRide, 'completed')}
                  disabled={actionLoadingId === activeRide.id}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Complete Delivery</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Two Columns: Open Requests & Driver History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            Open Dispatch Requests ({openRides.length})
          </h2>

          {loading ? (
            <p className="text-sm text-slate-500">Loading open requests...</p>
          ) : openRides.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
              No pending requests right now.
            </div>
          ) : (
            <div className="space-y-4">
              {openRides.map((ride) => (
                <div
                  key={ride.id}
                  className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-slate-500">
                      #{ride.id} • {ride.service_type} • {ride.customer_name}
                    </span>
                    <span className="text-base font-bold text-emerald-700">৳{ride.fare}</span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-sm text-slate-700">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{ride.pickup_location}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{ride.dropoff_location}</span>
                    </p>
                    {ride.package_note && (
                      <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded-lg">
                        Note: {ride.package_note}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => handleAcceptRide(ride.id)}
                    disabled={availability !== 'available' || actionLoadingId === ride.id}
                    className="mt-4 w-full py-2 rounded-lg text-sm font-semibold bg-amber-400 hover:bg-amber-500 text-slate-950 disabled:opacity-40 transition cursor-pointer"
                  >
                    {availability !== 'available'
                      ? 'Set Status to Available to Accept'
                      : actionLoadingId === ride.id
                      ? 'Accepting...'
                      : 'Accept Request'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Your Trip History</h2>
          {myRides.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
              You haven&apos;t completed any trips yet.
            </div>
          ) : (
            <div className="space-y-3">
              {myRides.map((ride) => (
                <div
                  key={ride.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-600">#{ride.id}</span>
                      <StatusBadge status={ride.status} />
                      <span className="text-sm font-bold text-slate-900">৳{ride.fare}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {ride.pickup_location} → {ride.dropoff_location}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedRideIdForLogs(ride.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Logs</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <RideLogsModal
        rideId={selectedRideIdForLogs}
        onClose={() => setSelectedRideIdForLogs(null)}
      />
    </div>
  );
};