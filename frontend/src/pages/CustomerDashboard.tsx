import React, { useEffect, useState } from 'react';
import { Package, Car, MapPin, RefreshCw, History, XCircle } from 'lucide-react';
import api from '../api/axios';
import type { Ride } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { RideLogsModal } from '../components/RideLogsModal';

export const CustomerDashboard: React.FC = () => {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [selectedRideIdForLogs, setSelectedRideIdForLogs] = useState<number | null>(null);

  const [serviceType, setServiceType] = useState<'delivery' | 'ride'>('delivery');
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropoffLocation, setDropoffLocation] = useState('');
  const [packageNote, setPackageNote] = useState('');
  const [fare, setFare] = useState('150');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/rides/history');
      setRides(res.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load ride history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleCreateRide = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await api.post('/rides', {
        service_type: serviceType,
        pickup_location: pickupLocation,
        dropoff_location: dropoffLocation,
        ...(packageNote.trim() ? { package_note: packageNote.trim() } : {}),
        fare: Number(fare),
      });

      setPickupLocation('');
      setDropoffLocation('');
      setPackageNote('');
      await fetchHistory();
    } catch (err: any) {
      const msg =
        err.response?.data?.errors?.[0]?.message ||
        err.response?.data?.message ||
        'Could not create request';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelRide = async (ride: Ride) => {
    try {
      await api.patch(`/rides/${ride.id}/status`, {
        status: 'cancelled',
        version: ride.version,
      });
      await fetchHistory();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel ride');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left: Dispatch Request Form */}
      <div className="lg:col-span-5">
        <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 sticky top-24">
          <h2 className="text-lg font-bold text-slate-900">Request a Dispatch</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Book an instant parcel delivery or ride
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleCreateRide} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setServiceType('delivery')}
                className={`flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                  serviceType === 'delivery'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Delivery</span>
              </button>
              <button
                type="button"
                onClick={() => setServiceType('ride')}
                className={`flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                  serviceType === 'ride'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                <Car className="w-4 h-4" />
                <span>Ride</span>
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Pickup Location
              </label>
              <input
                type="text"
                required
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="e.g., GEC Circle, Chattogram"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Dropoff Location
              </label>
              <input
                type="text"
                required
                value={dropoffLocation}
                onChange={(e) => setDropoffLocation(e.target.value)}
                placeholder="e.g., Agrabad Commercial Area"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            {serviceType === 'delivery' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Package Note (Optional)
                </label>
                <input
                  type="text"
                  value={packageNote}
                  onChange={(e) => setPackageNote(e.target.value)}
                  placeholder="e.g., Fragile box, call upon arrival"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Offered Fare (BDT)
              </label>
              <input
                type="number"
                min={0}
                required
                value={fare}
                onChange={(e) => setFare(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg font-semibold bg-amber-400 hover:bg-amber-500 text-slate-950 transition disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Dispatching...' : 'Confirm Request'}
            </button>
          </form>
        </div>
      </div>

      {/* Right: Customer Ride History */}
      <div className="lg:col-span-7">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Your Requests</h2>
          <button
            onClick={fetchHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading your requests...</p>
        ) : rides.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
            <p className="text-slate-600 font-medium">No requests yet</p>
            <p className="text-sm text-slate-400 mt-1">
              Create your first ride or delivery dispatch from the form.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {rides.map((ride) => (
              <div
                key={ride.id}
                className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        #{ride.id} • {ride.service_type}
                      </span>
                      <StatusBadge status={ride.status} />
                    </div>
                    <p className="text-lg font-bold text-slate-900 mt-1">৳{ride.fare}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedRideIdForLogs(ride.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    >
                      <History className="w-3.5 h-3.5" />
                      <span>Logs</span>
                    </button>

                    {(ride.status === 'requested' || ride.status === 'assigned') && (
                      <button
                        onClick={() => handleCancelRide(ride)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-700">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-500 font-medium">Pickup:</strong>{' '}
                      {ride.pickup_location}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-500 font-medium">Dropoff:</strong>{' '}
                      {ride.dropoff_location}
                    </span>
                  </div>
                  {ride.package_note && (
                    <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
                      Note: {ride.package_note}
                    </p>
                  )}
                </div>

                {ride.driver_name && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <span>
                      Rider: <strong className="text-slate-900">{ride.driver_name}</strong>
                    </span>
                    <span className="uppercase font-medium text-slate-500">
                      {ride.vehicle_type} • {ride.vehicle_plate}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <RideLogsModal
        rideId={selectedRideIdForLogs}
        onClose={() => setSelectedRideIdForLogs(null)}
      />
    </div>
  );
};