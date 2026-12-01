import { useMemo, useState } from 'react';
import { Bus, Clock, Lock, MapPin, Phone, Search, Users } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

const STATUSES = ['On Route', 'Arrived', 'Delayed'];

export default function TransportPage({ globalSearch = '' }) {
  const { data, activeRole, updateBus } = useCampus();
  const [stopSearch, setStopSearch] = useState('');

  const isAdmin = activeRole === 'admin';
  const query = (stopSearch || globalSearch).trim().toLowerCase();

  if (activeRole === 'faculty') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="mt-4 font-heading text-base font-bold text-slate-900">
          Transport Management Restricted
        </h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
          Bus route operations and live shuttle controls are accessible only to Administrators and commuting Students.
        </p>
      </div>
    );
  }

  const filteredBuses = useMemo(() => {
    if (!query) return data.buses;
    return data.buses.filter(
      (bus) =>
        bus.routeNo.toLowerCase().includes(query) ||
        bus.busNumber.toLowerCase().includes(query) ||
        bus.driverName.toLowerCase().includes(query) ||
        bus.stops.some((stop) => stop.toLowerCase().includes(query))
    );
  }, [data.buses, query]);

  const statusStyles = {
    'On Route': 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    Arrived: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    Delayed: 'bg-rose-50 text-rose-700 ring-rose-200',
  };

  return (
    <div className="space-y-6">
      {/* Header & Stop Search */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Campus Bus &amp; Transport</h2>
          <p className="text-xs text-slate-500">
            Search stops, view live shuttle status, and contact route drivers
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={stopSearch}
              onChange={(e) => setStopSearch(e.target.value)}
              placeholder="Search stop (e.g. Kothrud, Wakad)..."
              className="w-64 rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          {!isAdmin && (
            <span className="rounded-xl bg-slate-100 px-3 py-2 text-[11px] font-medium text-slate-500">
              Admin role can toggle bus status
            </span>
          )}
        </div>
      </div>

      {/* Bus Route Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        {filteredBuses.map((bus) => (
          <div
            key={bus.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Bus className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{bus.routeNo}</h3>
                    <p className="font-mono text-[11px] text-slate-500">{bus.busNumber}</p>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
                    statusStyles[bus.status] || 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {bus.status}
                </span>
              </div>

              {/* Timings & Occupancy */}
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1">
                  <Clock className="h-3.5 w-3.5 text-indigo-500" />
                  Departs {bus.departureTime} → ETA {bus.etaCampus}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  Seats: {bus.occupancy}
                </span>
              </div>

              {/* Stops Timeline */}
              <div className="mt-4 space-y-2 border-l-2 border-indigo-100 pl-3.5">
                {bus.stops.map((stop, idx) => {
                  const isMatch = query && stop.toLowerCase().includes(query);
                  const isLast = idx === bus.stops.length - 1;
                  return (
                    <div key={stop} className="relative flex items-center gap-2 text-xs">
                      <span
                        className={`-ml-[21px] h-2.5 w-2.5 rounded-full border-2 border-white ${
                          isLast ? 'bg-emerald-500' : 'bg-indigo-500'
                        }`}
                      />
                      <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                      <span
                        className={
                          isMatch
                            ? 'rounded bg-amber-100 px-1 font-semibold text-amber-900'
                            : isLast
                            ? 'font-semibold text-slate-900'
                            : 'text-slate-600'
                        }
                      >
                        {stop}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer Driver + Admin Controls */}
            <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>
                  Driver: <strong className="text-slate-800">{bus.driverName}</strong>
                </span>
                <a
                  href={`tel:${bus.driverPhone}`}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {bus.driverPhone}
                </a>
              </div>

              {isAdmin && (
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-2">
                  <span className="text-[11px] font-semibold text-slate-500">
                    Update Live Status:
                  </span>
                  <div className="flex gap-1.5">
                    {STATUSES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateBus(bus.id, { status: st })}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          bus.status === st
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredBuses.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No bus routes or stops match &ldquo;{query}&rdquo;.
        </div>
      )}
    </div>
  );
}
