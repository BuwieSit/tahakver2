import { useEffect, useState } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ContactForm from "../../components/ContactForm";
import { useNavigate, useLocation } from "react-router-dom";
import { Calendar, Users, Mail, Phone, User, CheckCircle2, ArrowLeft, Leaf } from "lucide-react";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { useData } from "../../contexts/DataContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { supabase } from "../../supaBaseClient";
import SeedToast from "../../components/SeedToast";

const toDateInputValue = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getBookingDateBounds = () => {
    const today = new Date();
    const minimum = new Date(today);
    minimum.setDate(minimum.getDate() + 3);
    const maximum = new Date(today);
    maximum.setFullYear(maximum.getFullYear() + 1);
    return {
        minBookingDate: toDateInputValue(minimum),
        maxBookingDate: toDateInputValue(maximum),
    };
};

const BOOKING_ERROR = "Unable to submit your booking. Please try again or reach out to our team.";

export default function Booking() {
    const navigate = useNavigate();
    const location = useLocation();
    const { packages } = useData();
    const { t } = useLanguage();

    // Check for selected package passed via router state or query param
    const selectedPackage = location.state?.selectedPackage || (() => {
        const params = new URLSearchParams(location.search);
        const pkgId = params.get('package');
        return pkgId ? packages.find(p => String(p.id) === String(pkgId)) : null;
    })();

    const [formData, setFormData] = useState({ 
        fullName: "", email: "", phone: "", date: "", guests: "2", requests: "" 
    });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [seedToast, setSeedToast] = useState(null);
    const [error, setError] = useState("");
    const [rateLimitMinutes, setRateLimitMinutes] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [userSeeds, setUserSeeds] = useState(0);
    const [hasAuthenticatedUser, setHasAuthenticatedUser] = useState(false);
    const [useSeedDiscount, setUseSeedDiscount] = useState(false);
    const [redemptionToast, setRedemptionToast] = useState(false);
    const [{ minBookingDate, maxBookingDate }] = useState(getBookingDateBounds);

    useEffect(() => {
        let isMounted = true;
        const loadSeedBalance = async () => {
            try {
                const { data: { user } = {}, error: authError } = await supabase.auth.getUser();
                if (authError) throw authError;
                if (!isMounted || !user) return;
                setHasAuthenticatedUser(true);
                const { data: seedRow, error: seedError } = await supabase
                    .from('seeds')
                    .select('total_seeds')
                    .eq('user_id', user.id)
                    .maybeSingle();
                if (seedError) throw seedError;
                if (isMounted) setUserSeeds(Number(seedRow?.total_seeds) || 0);
            } catch (seedError) {
                console.warn('Could not load booking seed balance:', seedError);
            }
        };
        loadSeedBalance();
        return () => { isMounted = false; };
    }, []);

    useEffect(() => {
        if (!redemptionToast) return undefined;
        const timer = setTimeout(() => setRedemptionToast(false), 3000);
        return () => clearTimeout(timer);
    }, [redemptionToast]);

    const guests = Number(formData.guests) || 2;
    const basePrice = Number(String(selectedPackage?.price ?? 0).replace(/,/g, '')) || 0;
    const subtotal = basePrice * guests;
    const discountAmount = useSeedDiscount && userSeeds >= 500 ? Math.round(subtotal * 0.05) : 0;
    const finalTotal = subtotal - discountAmount;

    // Block navigation only if not submitted and form is dirty
    const isDirty = !submitted && (formData.fullName !== "" || formData.email !== "" || formData.phone !== "" || formData.requests !== "");
    useUnsavedChanges(isDirty);

    const handleFieldChange = (fieldName) => (e) => {
        const value = e.target.value;
        setFormData(prev => ({ ...prev, [fieldName]: value }));
        setFieldErrors(prev => ({ ...prev, [fieldName]: '' }));
        setError("");
        setRateLimitMinutes(null);
    };

    const validate = () => {
        const errors = {};
        const name = formData.fullName.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        const phoneCharactersValid = /^\+?[0-9\s()-]+$/.test(formData.phone.trim());
        const phoneDigitCount = formData.phone.replace(/\D/g, '').length;

        if (name.length < 3) errors.fullName = "Please enter a valid full name.";
        if (!emailRegex.test(formData.email.trim())) errors.email = "Please enter a valid email address.";
        if (!phoneCharactersValid || phoneDigitCount < 10 || phoneDigitCount > 15) {
            errors.phone = "Please enter a valid 10–15 digit phone number.";
        }
        if (!formData.date) {
            errors.date = "Please select a travel date.";
        } else if (formData.date < minBookingDate) {
            errors.date = "The selected travel date must be at least 3 days in advance.";
        }

        return errors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        setFieldErrors(validationErrors);
        const firstValidationError = Object.values(validationErrors).find(Boolean);
        if (firstValidationError) {
            setError(firstValidationError);
            return;
        }

        setLoading(true);
        setError("");
        setRateLimitMinutes(null);

        try {
            const { data: { session } = {} } = await supabase.auth.getSession();
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
                },
                body: JSON.stringify({
                    ...formData,
                    packageId: selectedPackage?.id || null,
                    customActivities: location.state?.customActivities || null,
                    redeemSeeds: useSeedDiscount && userSeeds >= 500,
                }),
            });
            const responseBody = await response.json().catch(() => ({}));

            if (response.status === 429) {
                const retryAfter = Number(responseBody.retryAfter || response.headers.get('Retry-After') || 60);
                setRateLimitMinutes(Math.max(1, Math.ceil(retryAfter / 60)));
                return;
            }

            if (!response.ok) {
                const databaseError = [responseBody.constraint, responseBody.error]
                    .filter(Boolean)
                    .join(' ');
                const constraintErrors = [
                    ['bookings_booking_date_check', 'date', "The selected travel date must be at least 3 days in advance."],
                    ['bookings_phone_check', 'phone', "Please enter a valid 10–15 digit phone number."],
                    ['bookings_email_check', 'email', "Please enter a valid email address."],
                ];
                const matchedConstraint = constraintErrors.find(([constraint]) => databaseError.includes(constraint));

                if (matchedConstraint) {
                    const [, fieldName, message] = matchedConstraint;
                    setFieldErrors(prev => ({ ...prev, [fieldName]: message }));
                    setError(message);
                } else {
                    setError(responseBody.error || BOOKING_ERROR);
                }
                return;
            }

            if (response.status === 201) {
                if (responseBody.redeemedSeeds) setRedemptionToast(true);
                setSeedToast({ type: 'success', amount: 100, label: t.seedToastBookingReward });
            }
            setSubmitted(true);
        } catch {
            setError(BOOKING_ERROR);
        } finally {
            setLoading(false);
        }
    };

    const seedToastElement = seedToast && (
        <SeedToast
            key="booking-seed"
            type={seedToast.type}
            amount={seedToast.amount}
            label={seedToast.label}
            onDismiss={() => setSeedToast(null)}
        />
    );
    const redemptionToastElement = redemptionToast && (
        <div role="status" aria-live="polite" className="fixed left-4 right-4 top-36 z-[10002] mx-auto flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 shadow-lg sm:left-auto sm:right-4">
            <Leaf size={16} className="text-emerald-600" aria-hidden="true" />
            <span>{t.bookingSeedRedeemedToast}</span>
        </div>
    );

    if (submitted) {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 md:p-10 text-center font-primary-text">
                {seedToastElement}
                {redemptionToastElement}
                <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-border max-w-lg w-full">
                    <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 size={32} />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold font-primary-title text-accent mb-3">Request Received!</h2>
                    {selectedPackage && (
                        <div className="mb-4 p-3 bg-primary/5 border border-primary/20 rounded-xl text-xs text-accent font-semibold">
                            Booking inquiry for: <span className="font-bold text-primary">{selectedPackage.title}</span>
                        </div>
                    )}
                    <p className="text-sm md:text-base text-primary-text-color mb-8 opacity-80 leading-relaxed">
                        Thank you for choosing Tahak. Our Dolores coordination team will review your travel details and send a personalized itinerary and quote to your email within 24 hours.
                    </p>
                    <button onClick={() => navigate('/')} className="bg-primary text-white px-8 py-3 rounded-full font-bold hover:bg-primary/90 transition-colors shadow-md cursor-pointer">
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background font-primary-text">
            <Header />
            {seedToastElement}
            {redemptionToastElement}
            <main className="pt-28 md:pt-36 pb-16 md:pb-20 px-6 md:px-10 max-w-6xl mx-auto">
                {(error || rateLimitMinutes) && (
                    <div role="alert" className="text-red-700 text-center mb-6 bg-red-50 border border-red-200 p-4 rounded-xl text-sm font-medium">
                        {rateLimitMinutes ? (
                            <>
                                You've submitted several booking requests recently. Please wait {rateLimitMinutes} {rateLimitMinutes === 1 ? 'minute' : 'minutes'}, or message our team directly via{' '}
                                <a href="https://wa.me/?text=Hello%20TAHAK%2C%20I%20need%20help%20with%20a%20booking%20request." target="_blank" rel="noopener noreferrer" className="underline font-bold">WhatsApp</a>
                                {' '}or{' '}
                                <a href="https://www.facebook.com/profile.php?id=61578753895819" target="_blank" rel="noopener noreferrer" className="underline font-bold">Facebook</a>.
                            </>
                        ) : error}
                    </div>
                )}
                
                <div className="grid lg:grid-cols-2 gap-8 md:gap-16 items-start">
                    {/* Summary Side */}
                    <div className="bg-accent text-white p-6 md:p-10 rounded-3xl shadow-xl">
                        <h2 className="text-3xl md:text-4xl font-primary-title mb-4">Start your journey</h2>
                        <p className="text-sm md:text-base opacity-80 mb-6 leading-relaxed">
                            Fill out the form to receive a customized itinerary and price quote for your chosen wellness experience.
                        </p>

                        {/* Selected Package Badge & Info */}
                        {selectedPackage && (
                            <div className="mb-6 p-5 bg-white/10 rounded-2xl border border-white/20 backdrop-blur-sm">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-300 bg-white/15 px-2.5 py-0.5 rounded-full">
                                        Selected Experience
                                    </span>
                                    <span className="font-bold text-base text-emerald-300">
                                        ₱{Number(selectedPackage.price).toLocaleString()} <span className="text-xs font-normal opacity-75">/ person</span>
                                    </span>
                                </div>
                                <h3 className="font-primary-title text-xl font-bold text-white mb-1.5">{selectedPackage.title}</h3>
                                <p className="text-xs opacity-75 mb-3">{selectedPackage.duration} • {selectedPackage.group}</p>
                                <button 
                                    type="button" 
                                    onClick={() => navigate('/packages')}
                                    className="text-xs text-emerald-200 hover:text-white underline font-medium inline-flex items-center gap-1 cursor-pointer"
                                >
                                    <ArrowLeft size={12} />
                                    <span>Choose a different package</span>
                                </button>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="flex gap-4 p-4 bg-white/10 rounded-xl">
                                <Calendar className="text-primary shrink-0" />
                                <div>
                                    <p className="font-bold text-sm md:text-base">Flexible Planning</p>
                                    <p className="text-xs md:text-sm opacity-70">Adjust your dates based on availability and weather.</p>
                                </div>
                            </div>
                            <div className="flex gap-4 p-4 bg-white/10 rounded-xl">
                                <Users className="text-primary shrink-0" />
                                <div>
                                    <p className="font-bold text-sm md:text-base">Group Customization</p>
                                    <p className="text-xs md:text-sm opacity-70">Tailored packages and group pricing for any party size.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Form Side */}
                    <form onSubmit={handleSubmit} className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-border space-y-6">
                        <div>
                            <h3 className="text-xl md:text-2xl font-bold text-accent mb-1">Contact & Booking Details</h3>
                            {selectedPackage ? (
                                <p className="text-xs text-primary font-semibold">
                                    Reserving: <span className="font-bold">{selectedPackage.title}</span>
                                </p>
                            ) : (
                                <p className="text-xs text-primary-text-color/60">
                                    No package selected? You can also request a general inquiry or custom retreat.
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                            <InputField label="Full Name" value={formData.fullName} error={fieldErrors.fullName} icon={<User size={18} />} onChange={handleFieldChange('fullName')} />
                            <InputField label="Email Address" type="email" value={formData.email} error={fieldErrors.email} icon={<Mail size={18} />} onChange={handleFieldChange('email')} />
                            <InputField label="Phone Number" type="tel" value={formData.phone} error={fieldErrors.phone} icon={<Phone size={18} />} onChange={handleFieldChange('phone')} />
                            <div>
                                <label className="block text-xs md:text-sm font-bold text-accent mb-2">Number of Guests</label>
                                <select value={formData.guests} className="w-full p-4 border border-border rounded-xl bg-background text-sm md:text-base cursor-pointer" onChange={handleFieldChange('guests')}>
                                    {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs md:text-sm font-bold text-accent mb-2">Travel Date</label>
                            <input type="date" min={minBookingDate} max={maxBookingDate} value={formData.date} aria-invalid={Boolean(fieldErrors.date)} aria-describedby={fieldErrors.date ? 'booking-date-error' : undefined} className={`w-full p-4 border rounded-xl text-sm md:text-base cursor-pointer ${fieldErrors.date ? 'border-red-400 focus:border-red-500' : 'border-border'}`} onChange={handleFieldChange('date')} />
                            {fieldErrors.date && <p id="booking-date-error" role="alert" className="text-xs text-red-500 mt-1 font-medium">{fieldErrors.date}</p>}
                        </div>
                        <div>
                            <label className="block text-xs md:text-sm font-bold text-accent mb-2">Special Requests & Preferences</label>
                            <textarea 
                                rows="4" 
                                className="w-full p-4 border border-border rounded-xl text-sm md:text-base" 
                                placeholder={selectedPackage ? `Dietary restrictions, preferred arrival time for ${selectedPackage.title}, etc.` : "Dietary restrictions, special occasions, activity preferences, etc."} 
                                onChange={handleFieldChange('requests')}
                            />
                        </div>
                        {selectedPackage && (
                            <section aria-label="Booking price estimate" className="rounded-2xl border border-border bg-background p-4">
                                <h4 className="mb-3 font-bold text-accent">{t.bookingEstimatedPrice}</h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between gap-4 text-primary-text-color/75"><span>{t.bookingSubtotal}</span><span>₱{subtotal.toLocaleString()}</span></div>
                                    {discountAmount > 0 && <div className="flex justify-between gap-4 font-semibold text-emerald-700"><span>{t.bookingSeedDiscount}</span><span>-₱{discountAmount.toLocaleString()}</span></div>}
                                    <div className="flex justify-between gap-4 border-t border-border pt-2 font-bold text-accent"><span>{t.bookingEstimatedTotal}</span><span>₱{finalTotal.toLocaleString()}</span></div>
                                </div>
                            </section>
                        )}
                        {hasAuthenticatedUser ? userSeeds >= 500 ? (
                            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-primary-text-color">
                                <Leaf size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                                <span className="min-w-0 flex-1">
                                    <span className="block font-bold text-accent">🌱 {t.bookingSeedRedeemTitle}</span>
                                    <span className="mt-1 block text-sm text-primary-text-color/70">{t.bookingSeedBalance.replace('{count}', userSeeds)}</span>
                                </span>
                                <input type="checkbox" checked={useSeedDiscount} onChange={e => setUseSeedDiscount(e.target.checked)} className="mt-1 size-5 accent-primary" />
                            </label>
                        ) : (
                            <p className="rounded-xl bg-primary/5 px-4 py-3 text-sm text-primary-text-color/70">🌱 {t.bookingSeedLocked.replace('{count}', userSeeds)}</p>
                        ) : (
                            <p className="text-sm text-primary-text-color/60">🌱 {t.bookingSeedSignIn}</p>
                        )}
                        <button type="submit" disabled={loading} className="w-full p-4 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition text-sm md:text-base shadow-md cursor-pointer disabled:opacity-50">
                            {loading ? "Sending Request..." : "Request a Quote"}
                        </button>
                    </form>
                </div>
            </main>
            <ContactForm />
            <Footer />
        </div>
    );
}

function InputField({ label, type = "text", icon, onChange, value, error }) {
    return (
        <div>
            <label className="block text-sm font-bold text-accent mb-2">{label}</label>
            <div className="relative">
                <input type={type} value={value} aria-invalid={Boolean(error)} className={`w-full p-4 pl-12 border rounded-xl text-sm md:text-base ${error ? 'border-red-400 focus:border-red-500' : 'border-border'}`} placeholder={label} onChange={onChange} />
                <div className="absolute left-4 top-4.5 text-gray-400">{icon}</div>
            </div>
            {error && <p role="alert" className="text-xs text-red-500 mt-1 font-medium">{error}</p>}
        </div>
    );
}
