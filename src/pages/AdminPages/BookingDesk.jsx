import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Search,
  X,
} from 'lucide-react';
import { supabase } from '../../supaBaseClient';

const BOOKING_STATUSES = ['Pending', 'In Review', 'Confirmed', 'Declined', 'Completed', 'Cancelled'];
const STATUS_STYLES = {
  Pending: 'bg-yellow-500/20 text-yellow-400',
  'In Review': 'bg-blue-500/20 text-blue-400',
  Confirmed: 'bg-emerald-500/20 text-emerald-400',
  Declined: 'bg-red-500/20 text-red-400',
  Completed: 'bg-gray-500/20 text-gray-400',
  Cancelled: 'bg-orange-500/20 text-orange-400',
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const [year, month, day] = String(dateStr).slice(0, 10).split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
};

const timeAgo = (dateStr) => {
  const timestamp = new Date(dateStr).getTime();
  if (!Number.isFinite(timestamp)) return '—';
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return 'Just now';

  const units = [
    ['year', 365 * 24 * 60 * 60],
    ['month', 30 * 24 * 60 * 60],
    ['day', 24 * 60 * 60],
    ['hour', 60 * 60],
    ['minute', 60],
  ];
  const [unit, length] = units.find(([, length]) => seconds >= length) || units.at(-1);
  const count = Math.floor(seconds / length);
  return `${count} ${unit}${count === 1 ? '' : 's'} ago`;
};

const packageName = (id) => ({ 1: 'Kapwa', 2: 'Ugnayan', 3: 'Sama-Sama' }[id] ?? `Package ${id}`);

const fieldLabel = (key) => ({
  id: 'Booking ID',
  user_id: 'User ID',
  full_name: 'Full name',
  email: 'Email',
  phone: 'Phone',
  package_id: 'Package',
  booking_date: 'Travel date',
  guests_count: 'Guests',
  guests: 'Guests',
  custom_activities: 'Custom activities',
  requests: 'Special requests',
  special_requests: 'Special requests',
  confirmed_by: 'Updated by',
  created_at: 'Created',
  updated_at: 'Last updated',
}[key] || key.replaceAll('_', ' '));

const displayValue = (key, value) => {
  if (value == null || value === '') return '—';
  if (key === 'package_id') return `${packageName(value)} (ID: ${value})`;
  if (key === 'booking_date') return formatDate(value);
  if (key === 'created_at' || key === 'updated_at') return new Date(value).toLocaleString();
  if (typeof value === 'object') return JSON.stringify(value, null, 2);
  return String(value);
};

export default function BookingDesk() {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [activeStatus, setActiveStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('Pending');
  const [adminNotes, setAdminNotes] = useState('');
  const [drawerError, setDrawerError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchBookings = async () => {
      setIsLoading(true);
      setFetchError('');
      try {
        const { data, error } = await supabase
          .from('bookings')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (isMounted) setBookings(data || []);
      } catch (error) {
        if (isMounted) setFetchError(error.message || 'Unable to load bookings. Please try again.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchBookings();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(''), 3000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const conflictDates = useMemo(() => {
    const confirmedDateCounts = bookings.reduce((counts, booking) => {
      if (booking.status === 'Confirmed' && booking.booking_date) {
        counts.set(booking.booking_date, (counts.get(booking.booking_date) || 0) + 1);
      }
      return counts;
    }, new Map());
    return new Set([...confirmedDateCounts]
      .filter(([, count]) => count > 1)
      .map(([date]) => date));
  }, [bookings]);

  const counts = useMemo(() => ({
    All: bookings.length,
    ...Object.fromEntries(BOOKING_STATUSES.map(status => [
      status,
      bookings.filter(booking => booking.status === status).length,
    ])),
  }), [bookings]);

  const visibleBookings = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return bookings.filter(booking => {
      const matchesStatus = activeStatus === 'All' || booking.status === activeStatus;
      const matchesSearch = !normalizedQuery || [booking.full_name, booking.email, booking.phone]
        .some(value => String(value || '').toLowerCase().includes(normalizedQuery));
      return matchesStatus && matchesSearch;
    });
  }, [bookings, activeStatus, searchQuery]);

  const openDrawer = (booking) => {
    setSelectedBooking(booking);
    setSelectedStatus(booking.status || 'Pending');
    setAdminNotes(booking.admin_notes || '');
    setDrawerError('');
  };

  const closeDrawer = () => {
    if (isSaving) return;
    setSelectedBooking(null);
    setDrawerError('');
  };

  const saveBooking = async (event) => {
    event.preventDefault();
    if (!selectedBooking) return;
    setIsSaving(true);
    setDrawerError('');

    try {
      const { data: { user } = {}, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;

      const { error } = await supabase.from('bookings').update({
        status: selectedStatus,
        admin_notes: adminNotes,
        confirmed_by: user?.id || null,
        updated_at: new Date().toISOString(),
      }).eq('id', selectedBooking.id);

      if (error) throw error;

      const updatedBooking = { ...selectedBooking, status: selectedStatus, admin_notes: adminNotes, confirmed_by: user?.id || null, updated_at: new Date().toISOString() };
      setBookings(previous => previous.map(booking => booking.id === selectedBooking.id ? updatedBooking : booking));
      setSelectedBooking(null);
      setToast('Booking updated successfully.');
    } catch (error) {
      setDrawerError(error.message || 'Unable to save booking changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = ['All', ...BOOKING_STATUSES];

  return (
    <div className="admin-page admin-booking-page min-h-[calc(100vh-8rem)] space-y-6 text-gray-100">
      <div className="admin-page-heading">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-100">Booking desk</h1>
          <p className="mt-1 text-sm text-gray-400">Review guest inquiries and manage booking status.</p>
        </div>
        <div className="relative w-full sm:max-w-sm">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search bookings by name, email, or phone"
            placeholder="Search name, email, phone..."
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            className="admin-search-input w-full rounded-lg border border-gray-700 bg-gray-950 py-2.5 pl-10 pr-4 text-sm text-gray-200 placeholder:text-gray-500"
          />
        </div>
      </div>

      {fetchError && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{fetchError}</span>
        </div>
      )}

      <section className="admin-table-wrap">
        <div className="overflow-x-auto border-b border-gray-800 px-4 pt-2 sm:px-6">
          <div className="flex min-w-max gap-6" role="tablist" aria-label="Filter bookings by status">
            {tabs.map(tab => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeStatus === tab}
                onClick={() => setActiveStatus(tab)}
                className={`admin-booking-tab border-b-2 px-0.5 py-3 text-sm font-medium ${activeStatus === tab ? 'border-emerald-400 text-emerald-300' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
              >
                {tab} <span className={`ml-1 rounded-full px-2 py-0.5 text-xs ${activeStatus === tab ? 'bg-emerald-500/15 text-emerald-300' : 'bg-gray-800 text-gray-500'}`}>{counts[tab]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="admin-data-table w-full min-w-[1050px] text-left text-sm">
            <thead className="text-xs text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold">Guest</th>
                <th scope="col" className="px-4 py-4 font-semibold">Contact</th>
                <th scope="col" className="px-4 py-4 font-semibold">Package</th>
                <th scope="col" className="px-4 py-4 font-semibold">Travel date</th>
                <th scope="col" className="px-4 py-4 font-semibold">Guests</th>
                <th scope="col" className="px-4 py-4 font-semibold">Status</th>
                <th scope="col" className="px-6 py-4 font-semibold">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80">
              {isLoading ? (
                Array.from({ length: 3 }, (_, index) => (
                  <tr key={`skeleton-${index}`}>
                    {Array.from({ length: 7 }, (_, cell) => (
                      <td key={cell} className="px-4 py-5 first:pl-6 last:pr-6">
                        <div className="h-4 animate-pulse rounded bg-gray-800" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : fetchError ? null : visibleBookings.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    {bookings.length === 0 ? (
                      <>
                        <CalendarDays size={30} className="mx-auto mb-3 text-gray-600" />
                        <p className="font-semibold text-gray-300">No bookings yet</p>
                        <p className="mt-1 text-xs text-gray-500">New booking inquiries will appear here.</p>
                      </>
                    ) : (
                      <p className="text-gray-400">No bookings match your filters.</p>
                    )}
                  </td>
                </tr>
              ) : visibleBookings.map(booking => (
                <tr
                  key={booking.id}
                  tabIndex={0}
                  onClick={() => openDrawer(booking)}
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openDrawer(booking);
                    }
                  }}
                  className="admin-data-row cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-400 focus-visible:outline-offset-[-2px]"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 font-semibold text-gray-100">
                      <span>{booking.full_name || 'Unnamed guest'}</span>
                      {booking.status === 'Confirmed' && conflictDates.has(booking.booking_date) && (
                        <AlertTriangle size={16} className="shrink-0 text-amber-400" title="Date conflict: multiple bookings on this date" aria-label="Date conflict: multiple bookings on this date" />
                      )}
                    </div>
                    <p className="mt-1 max-w-[210px] truncate text-xs text-gray-500">{booking.email || '—'}</p>
                  </td>
                  <td className="px-4 py-4 text-gray-300">{booking.phone || '—'}</td>
                  <td className="px-4 py-4 text-gray-300">{booking.package_id == null ? 'Custom retreat' : packageName(booking.package_id)}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-gray-300">{formatDate(booking.booking_date)}</td>
                  <td className="px-4 py-4 text-gray-300">{booking.guests_count ?? booking.guests ?? '—'}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLES[booking.status] || 'bg-gray-500/20 text-gray-400'}`}>
                      {booking.status || 'Unknown'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-400">
                    <span className="inline-flex items-center gap-1.5"><Clock3 size={14} />{timeAgo(booking.created_at)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isLoading && !fetchError && bookings.length > 0 && (
          <div className="border-t border-gray-800 px-6 py-3 text-xs text-gray-500">
            Showing {visibleBookings.length} of {bookings.length} bookings
          </div>
        )}
      </section>

      {selectedBooking && (
        <>
          <button type="button" aria-label="Close booking details" onClick={closeDrawer} className="fixed inset-0 z-40 cursor-default bg-black/60" />
          <aside role="dialog" aria-modal="true" aria-labelledby="booking-drawer-title" className="fixed inset-y-0 right-0 z-50 flex w-full max-w-96 flex-col border-l border-gray-800 bg-gray-900 shadow-2xl">
            <div className="flex items-start justify-between border-b border-gray-800 px-6 py-5">
              <div>
              <p className="text-xs font-medium text-emerald-400">Booking details</p>
                <h2 id="booking-drawer-title" className="mt-1 text-xl font-bold text-white">{selectedBooking.full_name || 'Guest booking'}</h2>
              </div>
              <button type="button" onClick={closeDrawer} aria-label="Close details" className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-800 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              <section aria-label="Booking information" className="space-y-4">
                {Object.entries(selectedBooking)
                  .filter(([key]) => key !== 'status' && key !== 'admin_notes')
                  .map(([key, value]) => (
                    <div key={key}>
                      <p className="mb-1 text-xs font-medium text-gray-500">{fieldLabel(key)}</p>
                      <p className="break-words text-sm text-gray-200">{displayValue(key, value)}</p>
                    </div>
                  ))}
              </section>

              <form onSubmit={saveBooking} className="space-y-4 border-t border-gray-800 pt-5">
                <div>
                  <label htmlFor="booking-status" className="mb-2 block text-sm font-medium text-gray-300">Status</label>
                  <select
                    id="booking-status"
                    value={selectedStatus}
                    onChange={event => setSelectedStatus(event.target.value)}
                    className="admin-select w-full border-gray-700 bg-gray-950 px-3 text-sm text-gray-100"
                  >
                    {BOOKING_STATUSES.map(status => <option key={status} value={status}>{status}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="booking-admin-notes" className="mb-2 block text-sm font-medium text-gray-300">Admin notes</label>
                  <textarea
                    id="booking-admin-notes"
                    rows="5"
                    value={adminNotes}
                    onChange={event => setAdminNotes(event.target.value)}
                    placeholder="Add internal notes for your team..."
                    className="admin-search-input min-h-28 w-full resize-y border-gray-700 bg-gray-950 px-3 py-3 text-sm text-gray-100 placeholder:text-gray-500"
                  />
                </div>
                {drawerError && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{drawerError}</p>}
                <button type="submit" disabled={isSaving} className="admin-control admin-control-primary w-full">
                  {isSaving ? 'Saving changes...' : 'Save changes'}
                </button>
              </form>
            </div>
          </aside>
        </>
      )}

      {toast && (
        <div role="status" className="fixed bottom-4 right-4 z-[60] flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-800 px-4 py-3 text-sm font-medium text-white">
          <CheckCircle2 size={17} aria-hidden="true" />
          {toast}
        </div>
      )}
    </div>
  );
}
