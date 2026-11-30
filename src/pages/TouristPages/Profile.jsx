import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight, Leaf, UserRound } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import ContactForm from '../../components/ContactForm';
import LoadingScreen from '../../components/LoadingScreen';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../supaBaseClient';

const PACKAGE_NAMES = {
  1: 'Kapwa Package (3D2N)',
  2: 'Ugnayan Package (2D1N)',
  3: 'Sama-Sama Package (Day Tour)',
};

const SOURCE_LABELS = {
  booking: 'Booking reward',
  ad_view: 'Ad viewed',
  ad_click: 'Ad clicked',
  referral: 'Referral bonus',
  profile_complete: 'Profile completed',
  review: 'Review submitted',
};

const STATUS_STYLES = {
  Pending: 'bg-background text-primary-text-color',
  'In Review': 'bg-background text-primary-text-color',
  Confirmed: 'bg-primary/15 text-accent',
  Declined: 'bg-background text-primary-text-color',
  Completed: 'bg-background text-primary-text-color',
  Cancelled: 'bg-background text-primary-text-color',
};

const LOCALES = {
  EN: 'en-PH',
  UK: 'en-GB',
  FR: 'fr-FR',
  KO: 'ko-KR',
  JA: 'ja-JP',
};

const parseBookingDate = (dateStr) => {
  if (!dateStr) return null;
  const [year, month, day] = String(dateStr).slice(0, 10).split('-').map(Number);
  if (![year, month, day].every(Number.isFinite)) return null;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime()) || date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
};

const formatDate = (dateStr, locale) => {
  const date = parseBookingDate(dateStr);
  if (!date) return '—';
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
};

const getInitialCalendarMonth = (bookingRecords) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dates = bookingRecords.map(booking => parseBookingDate(booking.booking_date)).filter(Boolean);
  const upcomingDate = dates.filter(date => date >= today).sort((a, b) => a - b)[0];
  const mostRecentDate = dates.sort((a, b) => b - a)[0];
  const firstVisibleDate = upcomingDate || mostRecentDate || today;
  return new Date(firstVisibleDate.getFullYear(), firstVisibleDate.getMonth(), 1);
};
const formatTransactionDate = (dateStr, locale) => {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
};

const timeAgo = (dateStr, locale) => {
  const timestamp = new Date(dateStr).getTime();
  if (!Number.isFinite(timestamp)) return 'Date unavailable';
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  const relativeTime = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (seconds < 60) return relativeTime.format(0, 'second');
  const units = [
    ['year', 365 * 24 * 60 * 60],
    ['month', 30 * 24 * 60 * 60],
    ['day', 24 * 60 * 60],
    ['hour', 60 * 60],
    ['minute', 60],
  ];
  const [unit, length] = units.find(([, length]) => seconds >= length) || units.at(-1);
  const count = Math.floor(seconds / length);
  return relativeTime.format(-count, unit);
};

function SectionSkeleton({ rows = 2 }) {
  return (
    <div className="space-y-4" aria-label="Loading profile data">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="animate-pulse motion-reduce:animate-none border-b border-border py-5 last:border-b-0">
          <div className="mb-3 h-4 w-1/3 rounded bg-border" />
          <div className="h-3 w-2/3 rounded bg-background" />
        </div>
      ))}
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const locale = LOCALES[language] || 'en-PH';
  const [user, setUser] = useState(null);
  const [seeds, setSeeds] = useState({ total_seeds: 0, lifetime_seeds: 0 });
  const [transactions, setTransactions] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      setIsCheckingAuth(true);
      try {
        const { data: { user: authenticatedUser } = {}, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!authenticatedUser) {
          if (isMounted) navigate('/access', { replace: true });
          return;
        }
        if (!isMounted) return;

        setUser(authenticatedUser);
        setIsCheckingAuth(false);
        setIsLoadingData(true);

        const [seedResult, transactionResult, bookingResult] = await Promise.all([
          supabase.from('seeds').select('total_seeds, lifetime_seeds').eq('user_id', authenticatedUser.id).maybeSingle(),
          supabase.from('seed_transactions').select('amount, source, created_at').eq('user_id', authenticatedUser.id).order('created_at', { ascending: false }).limit(20),
          supabase.from('bookings').select('id, package_id, booking_date, guests_count, status, created_at').eq('user_id', authenticatedUser.id).order('created_at', { ascending: false }),
        ]);

        if (!isMounted) return;
        if (seedResult.error || transactionResult.error || bookingResult.error) {
          setLoadError(true);
          return;
        }

        setSeeds({
          total_seeds: seedResult.data?.total_seeds ?? 0,
          lifetime_seeds: seedResult.data?.lifetime_seeds ?? 0,
        });
        setTransactions(transactionResult.data || []);
        const loadedBookings = bookingResult.data || [];
        setBookings(loadedBookings);
        setCalendarMonth(getInitialCalendarMonth(loadedBookings));
      } catch {
        if (isMounted) {
          setIsCheckingAuth(false);
          setLoadError(true);
        }
      } finally {
        if (isMounted) {
          setIsCheckingAuth(false);
          setIsLoadingData(false);
        }
      }
    };

    loadProfile();
    return () => { isMounted = false; };
  }, [navigate]);

  if (isCheckingAuth) return <LoadingScreen />;
  if (!user) return null;

  const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Guest';
  const initial = user.email?.charAt(0).toUpperCase() || displayName.charAt(0).toUpperCase();
  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString(locale, { year: 'numeric', month: 'long' })
    : '—';

  return (
    <div className="min-h-screen bg-background font-primary-text">
      <Header />
      <main className="profile-page mx-auto max-w-7xl px-6 pb-16 pt-28 md:px-10 md:pb-20 md:pt-36">
        <header className="mb-10 border-b border-border pb-7 md:mb-12 md:pb-9">
          <h1 className="max-w-[20ch] break-words font-primary-title text-3xl leading-tight text-accent md:text-5xl">Your Profile</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-primary-text-color/75">Your bookings and seed activity in one place.</p>
        </header>

        {loadError && (
          <div role="alert" className="mb-8 border-l-4 border-primary bg-white p-4 text-sm font-medium text-accent">
            Failed to load profile data. Please refresh.
          </div>
        )}

        <div className="space-y-8 md:space-y-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
            <section className="rounded-3xl border border-border bg-white p-6 shadow-sm md:p-8" aria-labelledby="profile-info-title">
              <h2 id="profile-info-title" className="mb-6 text-xl font-bold text-accent">{t.profileUserInfo}</h2>
              <div className="flex items-start gap-5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/15 text-2xl font-bold text-primary md:h-20 md:w-20 md:text-3xl" aria-hidden="true">
                  {initial}
                </div>
                <div className="min-w-0 pt-1">
                  <h3 className="break-words text-xl font-bold text-accent md:text-2xl">{displayName}</h3>
                  <p className="mt-2 break-all text-sm text-primary-text-color/70">{user.email}</p>
                  <p className="mt-4 flex items-center gap-2 text-sm text-primary-text-color/70">
                    <UserRound size={16} className="shrink-0 text-primary" aria-hidden="true" />
                    <span>{t.profileMemberSince} {memberSince}</span>
                  </p>
                </div>
              </div>
            </section>

            {isLoadingData ? (
              <SectionSkeleton rows={2} />
            ) : (
              <section className="rounded-3xl border border-border bg-white p-6 shadow-sm md:p-8" aria-labelledby="seed-balance-title">
                <div className="mb-5 flex items-center gap-3">
                  <Leaf size={23} className="text-primary" aria-hidden="true" />
                  <h2 id="seed-balance-title" className="text-xl font-bold text-accent">Seed Balance</h2>
                </div>
                <p className="font-primary-title text-5xl leading-none tabular-nums text-accent md:text-6xl">{Number(seeds.total_seeds).toLocaleString()}</p>
                <p className="mt-2 text-sm text-primary-text-color/70">Seeds available</p>
                <p className="mt-6 border-t border-border pt-5 text-sm text-primary-text-color/70">
                  Lifetime earned <span className="font-bold tabular-nums text-accent">{Number(seeds.lifetime_seeds).toLocaleString()}</span>
                </p>
              </section>
            )}
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] lg:gap-8">
            <section className="min-w-0 rounded-3xl border border-border bg-white p-6 shadow-sm md:p-8" aria-labelledby="transactions-title">
              <div className="mb-5 border-b border-border pb-5">
                <h2 id="transactions-title" className="break-words text-2xl font-bold text-accent md:text-3xl">Seed Transaction History</h2>
              </div>

              {isLoadingData ? <SectionSkeleton rows={4} /> : transactions.length === 0 ? (
                <p className="py-6 text-base leading-relaxed text-primary-text-color/75">
                  No seed activity yet. Start earning by booking a tour!
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {transactions.map((transaction, index) => (
                    <li key={`${transaction.created_at}-${transaction.source}-${index}`} className="flex items-start justify-between gap-3 py-5 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-accent">{SOURCE_LABELS[transaction.source] || transaction.source || 'Seed Activity'}</p>
                        <p className="mt-1 text-xs text-primary-text-color/60">{formatTransactionDate(transaction.created_at, locale)}</p>
                      </div>
                      <p className="shrink-0 text-sm font-bold tabular-nums text-primary">+{Number(transaction.amount || 0).toLocaleString()} seeds</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="min-w-0 rounded-3xl border border-border bg-white p-6 shadow-sm md:p-8" aria-labelledby="bookings-title">
              <div className="mb-7 flex items-center justify-between gap-4 border-b border-border pb-5">
                <h2 id="bookings-title" className="break-words font-primary-title text-3xl leading-tight text-accent md:text-4xl">My Bookings</h2>
                <CalendarDays size={24} className="shrink-0 text-primary" aria-hidden="true" />
              </div>

              <section aria-labelledby="booked-packages-title">
                <h3 id="booked-packages-title" className="mb-4 text-xl font-bold text-accent">{t.profileBookedPackages}</h3>
                {isLoadingData ? <SectionSkeleton rows={2} /> : bookings.length === 0 ? (
                  <div className="py-3">
                    <p className="text-base text-primary-text-color/75">You haven’t made any bookings yet.</p>
                    <Link to="/booking" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:brightness-90">
                      Explore booking options
                    </Link>
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {bookings.map(booking => (
                      <li key={booking.id} className="py-5 first:pt-0 last:pb-0">
                        <article className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="min-w-0">
                            <h4 className="break-words text-base font-bold text-accent md:text-lg">{PACKAGE_NAMES[booking.package_id] ?? 'Custom Booking'}</h4>
                            <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-primary-text-color/70">
                              <div className="flex gap-1"><dt>{t.profileTravelDate}:</dt><dd>{formatDate(booking.booking_date, locale)}</dd></div>
                              <div className="flex gap-1"><dt>{booking.guests_count === 1 ? t.profileGuest : t.profileGuests}:</dt><dd>{booking.guests_count}</dd></div>
                            </dl>
                            <p className="mt-2 text-xs text-primary-text-color/55">{t.profileSubmitted} {timeAgo(booking.created_at, locale)}</p>
                          </div>
                          <span className={`w-fit shrink-0 rounded-full px-3 py-1 text-sm font-bold ${STATUS_STYLES[booking.status] || 'bg-background text-primary-text-color'}`}>
                            {booking.status || 'Unknown'}
                          </span>
                        </article>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="mt-8 border-t border-border pt-6" aria-labelledby="booking-calendar-title">
                <div className="mb-4">
                  <h3 id="booking-calendar-title" className="text-xl font-bold text-accent">{t.profileCalendarTitle}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-primary-text-color/70">{t.profileCalendarHint}</p>
                </div>
                <BookingCalendar
                  bookings={bookings}
                  month={calendarMonth}
                  onMonthChange={setCalendarMonth}
                  language={language}
                  locale={locale}
                  isLoading={isLoadingData}
                  t={t}
                />
              </section>
            </section>
          </div>
        </div>

        <ContactForm />
      </main>
      <Footer />
    </div>
  );
}

function BookingCalendar({ bookings, month, onMonthChange, language, locale, isLoading, t }) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const monthTitle = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month);
  const monthStartsMonday = language === 'UK' || language === 'FR';
  const weekStart = monthStartsMonday ? 1 : 0;
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const leadingEmptyDays = (firstDay - weekStart + 7) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cellCount = Math.ceil((leadingEmptyDays + daysInMonth) / 7) * 7;
  const bookingDates = new Set(bookings.map(booking => String(booking.booking_date || '').slice(0, 10)));
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const weekdays = Array.from({ length: 7 }, (_, index) => {
    const weekdayOffset = (index + weekStart) % 7;
    return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, 7 + weekdayOffset));
  });
  const weeks = Array.from({ length: cellCount / 7 }, (_, weekIndex) => (
    Array.from({ length: 7 }, (_, dayIndex) => {
      const day = weekIndex * 7 + dayIndex - leadingEmptyDays + 1;
      return day > 0 && day <= daysInMonth ? day : null;
    })
  ));

  const moveMonth = (amount) => {
    onMonthChange(current => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="min-w-0 font-semibold capitalize text-accent" aria-live="polite">{monthTitle}</p>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => moveMonth(-1)} aria-label={t.profilePreviousMonth} className="flex min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-accent transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-50">
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => moveMonth(1)} aria-label={t.profileNextMonth} className="flex min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-accent transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-50">
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <table className="w-full table-fixed border-separate border-spacing-y-1" aria-label={monthTitle}>
        <thead>
          <tr>
            {weekdays.map((weekday, index) => (
              <th key={`${weekday}-${index}`} scope="col" className="pb-2 text-center text-xs font-medium text-primary-text-color/65">{weekday}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, weekIndex) => (
            <tr key={weekIndex}>
              {week.map((day, dayIndex) => {
                if (!day) return <td key={dayIndex} aria-hidden="true" />;
                const dateKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isBooked = bookingDates.has(dateKey);
                const isToday = dateKey === todayKey;
                const dateLabel = formatDate(dateKey, locale);

                return (
                  <td key={dateKey} aria-label={isBooked ? `${dateLabel}, ${t.profileCalendarBooked}` : dateLabel} title={isBooked ? t.profileCalendarBooked : undefined} className="p-0.5 text-center align-middle">
                    <div className={`mx-auto flex min-h-14 flex-col items-center justify-center rounded-xl border text-sm ${
                      isBooked
                        ? 'border-primary/30 bg-primary/10 font-bold text-accent'
                        : isToday
                          ? 'border-border bg-background text-accent'
                          : 'border-transparent text-primary-text-color'
                    }`}>
                      <time dateTime={dateKey} aria-current={isToday ? 'date' : undefined}>{day}</time>
                      {isBooked && <Leaf size={12} className="mt-0.5 text-primary" aria-hidden="true" />}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {!isLoading && bookings.length === 0 && <p className="mt-3 text-sm text-primary-text-color/65">{t.profileCalendarEmpty}</p>}
    </div>
  );
}
