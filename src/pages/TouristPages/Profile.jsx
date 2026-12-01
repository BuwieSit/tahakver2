import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Circle, Leaf, LoaderCircle, Mail, MapPin, Phone, User, UserRound, X } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import ContactForm from '../../components/ContactForm';
import LoadingScreen from '../../components/LoadingScreen';
import SeedToast from '../../components/SeedToast';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../supaBaseClient';
import { awardSeeds } from '../../utils/seedHelper';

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
  redemption: '🎟️ Booking Discount (-5%)',
};

const formatSeedAmount = (amount) => {
  const value = Number(amount) || 0;
  return `${value > 0 ? '+' : ''}${value.toLocaleString()} 🌱`;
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
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileFormError, setProfileFormError] = useState('');
  const [profileUpdated, setProfileUpdated] = useState(false);
  const [toast, setToast] = useState(null);
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '', city: '', wellnessInterest: '' });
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

  useEffect(() => {
    if (!isEditingProfile) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSavingProfile) setIsEditingProfile(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditingProfile, isSavingProfile]);

  if (isCheckingAuth) return <LoadingScreen />;
  if (!user) return null;

  const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Guest';
  const initial = user.email?.charAt(0).toUpperCase() || displayName.charAt(0).toUpperCase();
  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString(locale, { year: 'numeric', month: 'long' })
    : '—';
  const profileFields = [
    { key: 'email', label: t.profileCompletionEmail, complete: Boolean(user.email) },
    { key: 'fullName', label: t.profileCompletionName, complete: Boolean(user.user_metadata?.full_name?.trim()) },
    { key: 'phone', label: t.profileCompletionPhone, complete: Boolean(user.user_metadata?.phone?.trim()) },
    { key: 'city', label: t.profileCompletionLocation, complete: Boolean(user.user_metadata?.city?.trim()) },
  ];
  const completionPercent = profileFields.filter(field => field.complete).length * 25;

  const openProfileEditor = () => {
    setProfileForm({
      fullName: user.user_metadata?.full_name || '',
      phone: user.user_metadata?.phone || '',
      city: user.user_metadata?.city || '',
      wellnessInterest: user.user_metadata?.wellness_interest || '',
    });
    setProfileFormError('');
    setIsEditingProfile(true);
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    const phoneValue = profileForm.phone.trim();
    const phoneDigits = phoneValue.replace(/\D/g, '').length;
    if (phoneValue && (!/^\+?[0-9\s()-]+$/.test(phoneValue) || phoneDigits < 10 || phoneDigits > 15)) {
      setProfileFormError(t.profilePhoneInvalid);
      return;
    }

    setIsSavingProfile(true);
    setProfileFormError('');
    setProfileUpdated(false);
    try {
      const { data: updateData, error: updateError } = await supabase.auth.updateUser({
        data: {
          full_name: profileForm.fullName.trim(),
          phone: phoneValue,
          city: profileForm.city.trim(),
          wellness_interest: profileForm.wellnessInterest,
        },
      });
      if (updateError) throw updateError;

      const updatedUser = updateData?.user || {
        ...user,
        user_metadata: {
          ...user.user_metadata,
          full_name: profileForm.fullName.trim(),
          phone: phoneValue,
          city: profileForm.city.trim(),
          wellness_interest: profileForm.wellnessInterest,
        },
      };
      setUser(updatedUser);
      setIsEditingProfile(false);
      setProfileUpdated(true);
      window.setTimeout(() => setProfileUpdated(false), 4000);

      const isComplete = Boolean(
        updatedUser.email &&
        updatedUser.user_metadata?.full_name?.trim() &&
        updatedUser.user_metadata?.phone?.trim() &&
        updatedUser.user_metadata?.city?.trim()
      );
      if (isComplete) {
        const { data: existingBonus, error: bonusLookupError } = await supabase
          .from('seed_transactions')
          .select('id')
          .eq('user_id', updatedUser.id)
          .eq('source', 'profile_complete')
          .maybeSingle();

        if (bonusLookupError) {
          console.error('Could not check profile completion bonus:', bonusLookupError);
          setToast({ type: 'error', message: t.profileBonusCheckError });
        } else if (!existingBonus) {
          const awardResult = await awardSeeds(updatedUser.id, 50, 'profile_complete');
          if (awardResult.ok) {
            setToast({ type: 'success', amount: 50, label: t.profileCompletedLabel });
            setSeeds(previous => ({
              total_seeds: Number(previous.total_seeds) + 50,
              lifetime_seeds: Number(previous.lifetime_seeds) + 50,
            }));
            setTransactions(previous => [{
              amount: 50,
              source: 'profile_complete',
              created_at: new Date().toISOString(),
            }, ...previous].slice(0, 20));
          } else {
            setToast({ type: 'error', message: t.profileBonusAwardError });
          }
        }
      }
    } catch (saveError) {
      console.error('Could not update profile:', saveError);
      setProfileFormError(t.profileSaveError);
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="min-h-screen bg-background font-primary-text">
      <Header />
      {toast && <SeedToast type={toast.type} amount={toast.amount} label={toast.label} message={toast.message} onDismiss={() => setToast(null)} />}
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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.15fr_0.85fr] md:gap-8">
            <section className="min-h-full rounded-3xl border border-border bg-white p-7 shadow-sm md:p-9" aria-labelledby="profile-info-title">
              <h2 id="profile-info-title" className="mb-7 font-primary-title text-2xl text-accent md:text-3xl">{t.profileUserInfo}</h2>
              <div className="flex items-start gap-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-3xl font-bold text-primary md:h-24 md:w-24 md:text-4xl" aria-hidden="true">
                  {initial}
                </div>
                <div className="min-w-0 pt-1">
                  <h3 className="break-words text-2xl font-bold leading-tight text-accent md:text-3xl">{displayName}</h3>
                  <p className="mt-3 break-all text-base text-primary-text-color/70">{user.email}</p>
                  <p className="mt-4 flex items-center gap-2 text-sm text-primary-text-color/70">
                    <UserRound size={16} className="shrink-0 text-primary" aria-hidden="true" />
                    <span>{t.profileMemberSince} {memberSince}</span>
                  </p>
                </div>
              </div>
              <div className="mt-8 border-t border-border pt-6" aria-labelledby="profile-completion-title">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <h3 id="profile-completion-title" className="font-bold text-accent">{t.profileSetupTitle}</h3>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold tabular-nums text-primary">{completionPercent}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-primary/10" role="progressbar" aria-label={t.profileSetupTitle} aria-valuemin={0} aria-valuemax={100} aria-valuenow={completionPercent}>
                  <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${completionPercent}%` }} />
                </div>
                {completionPercent < 100 ? (
                  <>
                    <p className="mt-4 text-sm leading-relaxed text-primary-text-color/75">{t.profileCompletionPrompt}</p>
                    <ul className="mt-3 space-y-2">
                      {profileFields.map(({ key, label, complete }) => (
                        <li key={key} className="flex items-center gap-2 text-sm text-primary-text-color/75">
                          {complete ? <Check size={16} className="text-primary" aria-hidden="true" /> : <Circle size={16} className="text-primary-text-color/35" aria-hidden="true" />}
                          <span>{label}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="mt-4 text-sm leading-relaxed text-primary-text-color/75">{t.profileCompletionCongrats}</p>
                )}
                <button type="button" onClick={openProfileEditor} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full border border-primary px-5 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  {completionPercent < 100 ? t.profileEditButton : t.profileEditDetailsButton}
                </button>
                {profileUpdated && <p role="status" className="mt-3 text-sm font-semibold text-primary">{t.profileUpdatedMessage}</p>}
              </div>
            </section>

            {isLoadingData ? (
              <SectionSkeleton rows={2} />
            ) : (
              <section className="flex min-h-full flex-col justify-between rounded-3xl border border-primary/20 bg-primary/5 p-7 shadow-sm md:p-9" aria-labelledby="seed-balance-title">
                <div>
                  <div className="mb-8 flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
                      <Leaf size={24} aria-hidden="true" />
                    </span>
                    <h2 id="seed-balance-title" className="font-primary-title text-2xl text-accent md:text-3xl">Seed Balance</h2>
                  </div>
                  <p className="font-primary-title text-6xl leading-none tabular-nums text-accent md:text-7xl">{Number(seeds.total_seeds).toLocaleString()}</p>
                  <p className="mt-3 text-base text-primary-text-color/70">Seeds available</p>
                </div>
                <p className="mt-10 flex items-center justify-between gap-4 rounded-2xl border border-primary/10 bg-white/80 px-5 py-4 text-sm text-primary-text-color/70">
                  <span>Lifetime earned</span><span className="font-bold tabular-nums text-accent">{Number(seeds.lifetime_seeds).toLocaleString()}</span>
                </p>
              </section>
            )}
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.7fr)] lg:gap-8">
            <section className="order-2 min-w-0 rounded-3xl border border-border bg-white p-5 shadow-sm md:p-6 lg:order-1" aria-labelledby="transactions-title">
              <div className="mb-4 border-b border-border pb-4">
                <h2 id="transactions-title" className="break-words text-xl font-bold text-accent md:text-2xl">Seed Transaction History</h2>
              </div>

              {isLoadingData ? <SectionSkeleton rows={4} /> : transactions.length === 0 ? (
                <p className="py-6 text-base leading-relaxed text-primary-text-color/75">
                  No seed activity yet. Start earning by booking a tour!
                </p>
              ) : (
                <ul className="max-h-[32rem] divide-y divide-border overflow-y-auto overscroll-contain pr-2">
                  {transactions.map((transaction, index) => (
                    <li key={`${transaction.created_at}-${transaction.source}-${index}`} className="flex items-start justify-between gap-2 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="break-words text-xs font-semibold text-accent md:text-sm">{SOURCE_LABELS[transaction.source] || transaction.source || 'Seed Activity'}</p>
                        <p className="mt-1 text-[11px] text-primary-text-color/60">{formatTransactionDate(transaction.created_at, locale)}</p>
                      </div>
                      <p className={`shrink-0 text-xs font-bold tabular-nums md:text-sm ${Number(transaction.amount) < 0 ? 'text-amber-700' : 'text-primary'}`}>{formatSeedAmount(transaction.amount)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="order-1 min-w-0 rounded-3xl border border-primary/20 bg-white p-6 shadow-sm md:p-8 lg:order-2" aria-labelledby="bookings-title">
              <div className="-mx-6 -mt-6 mb-7 flex items-center justify-between gap-4 rounded-t-3xl border-b border-primary/15 bg-primary/5 px-6 py-6 md:-mx-8 md:-mt-8 md:px-8 md:py-7">
                <div>
                  <h2 id="bookings-title" className="break-words font-primary-title text-4xl leading-tight text-accent md:text-5xl">My Bookings</h2>
                </div>
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-primary shadow-sm md:h-16 md:w-16">
                  <CalendarDays size={28} aria-hidden="true" />
                </span>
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
                      <li key={booking.id} className="py-6 first:pt-0 last:pb-0">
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
      {isEditingProfile && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center overflow-y-auto bg-accent/60 p-4" onMouseDown={event => { if (event.target === event.currentTarget && !isSavingProfile) setIsEditingProfile(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="profile-editor-title" className="my-auto w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-xl md:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 id="profile-editor-title" className="font-primary-title text-2xl font-bold text-accent">{t.profileEditButton}</h2>
                <p className="mt-2 text-sm text-primary-text-color/70">{t.profileCompletionPrompt}</p>
              </div>
              <button type="button" onClick={() => setIsEditingProfile(false)} disabled={isSavingProfile} aria-label={t.profileCancel} className="flex size-10 shrink-0 items-center justify-center rounded-full text-accent transition-colors hover:bg-background disabled:opacity-50">
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleProfileSave} className="space-y-5">
              <ProfileInput label={t.profileCompletionName} icon={<User size={18} />} value={profileForm.fullName} onChange={value => setProfileForm(previous => ({ ...previous, fullName: value }))} />
              <ProfileInput label={t.profileCompletionPhone} type="tel" icon={<Phone size={18} />} value={profileForm.phone} onChange={value => setProfileForm(previous => ({ ...previous, phone: value }))} />
              <ProfileInput label={t.profileCompletionLocation} icon={<MapPin size={18} />} value={profileForm.city} onChange={value => setProfileForm(previous => ({ ...previous, city: value }))} />
              <div>
                <label htmlFor="profile-wellness-interest" className="mb-2 block text-sm font-bold text-accent">{t.profileWellnessInterest}</label>
                <select id="profile-wellness-interest" value={profileForm.wellnessInterest} onChange={event => setProfileForm(previous => ({ ...previous, wellnessInterest: event.target.value }))} className="w-full rounded-xl border border-border bg-background p-4 text-sm text-primary-text-color focus:border-primary">
                  <option value="">{t.profileWellnessChoose}</option>
                  {[
                    ['Tuob & Traditional Hilot', t.profileInterestHilot],
                    ['Water Meditation & Cleansing', t.profileInterestWater],
                    ['Organic Farm Tour', t.profileInterestFarm],
                    ['Mt. Banahaw Trek', t.profileInterestTrek],
                    ['Forest Bathing', t.profileInterestForest],
                  ].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              {profileFormError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{profileFormError}</p>}
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setIsEditingProfile(false)} disabled={isSavingProfile} className="min-h-11 rounded-full border border-border px-5 py-2.5 text-sm font-bold text-accent transition-colors hover:bg-background disabled:opacity-50">{t.profileCancel}</button>
                <button type="submit" disabled={isSavingProfile} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60">
                  {isSavingProfile && <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />}
                  {isSavingProfile ? t.profileSaving : t.profileSaveChanges}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      <Footer />
    </div>
  );
}

function ProfileInput({ label, type = 'text', icon, value, onChange }) {
  const inputId = `profile-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block text-sm font-bold text-accent">{label}</label>
      <div className="relative">
        <input id={inputId} type={type} value={value} onChange={event => onChange(event.target.value)} className="w-full rounded-xl border border-border bg-background p-4 pl-12 text-sm text-primary-text-color focus:border-primary" />
        <span className="absolute left-4 top-4 text-primary-text-color/50" aria-hidden="true">{icon}</span>
      </div>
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
