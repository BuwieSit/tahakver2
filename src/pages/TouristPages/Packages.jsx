import { createElement, useState, useMemo, useEffect } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ContactForm from "../../components/ContactForm";
import { useNavigate } from "react-router-dom";
import {
    Clock,
    Users,
    Search,
    X,
    Check,
    ArrowRight,
    Sparkles,
    Compass,
    CalendarCheck,
    ChevronDown,
    ChevronUp,
    SlidersHorizontal,
    TreePine
} from 'lucide-react';
import { useData } from "../../contexts/DataContext";
import useInView from "../../hooks/useInView";
import samasama1 from "../../assets/TOUR_PACKAGES/samasama1.png";
import samasama2 from "../../assets/TOUR_PACKAGES/samasama2.png";
import kapwa1 from "../../assets/TOUR_PACKAGES/kapwa1.png";
import kapwa2 from "../../assets/TOUR_PACKAGES/kapwa2.png";
import ugnayan1 from "../../assets/TOUR_PACKAGES/ugnayan1.png";
import ugnayan2 from "../../assets/TOUR_PACKAGES/ugnayan2.png";

/* ─── Package helpers (content-only, wiring unchanged) ─────────────────── */

export const getPackageCategory = (pkg) => {
    const text = `${pkg?.title || ""} ${pkg?.duration || ""} ${pkg?.desc || ""}`.toLowerCase();
    if (text.includes("3 days") || text.includes("3d2n")) return "3D2N Retreat";
    if (text.includes("2 days") || text.includes("2d1n")) return "2D1N Sanctuary";
    if (text.includes("day tour") || text.includes("day trip") || text.includes("full day")) return "Day Tour";
    return "Wellness Tour";
};

export const getPackageInclusions = (pkg) => {
    const presetInclusions = {
        1: [
            "Mt. Banahaw guided trek with Pamumuwesto",
            "Banahaw Circle Nature Retreat stay (2 Nights)",
            "Sta. Lucia Falls water cleansing & coconut treat",
            "FarmKO organic farm-to-table tour & lunch",
            "Tuob with coconut charcoal & traditional Hilot",
            "Restorative Kawa bath & Tacsyapo reflection",
            "All wholesome meals & welcome herbal/charcoal detox"
        ],
        2: [
            "Banahaw Circle Nature Retreat stay (1 Night)",
            "Arnis stick yoga & Mt. Banahaw forest bathing",
            "Sta. Lucia Falls meditation with coconut treat",
            "Tuob with coconut charcoal & traditional Hilot",
            "Farm-to-table lunch & bonfire cultural story circle",
            "Kawa bath & Tacsyapo reflection activity"
        ],
        3: [
            "Mt. Banahaw guided trek with folklore storytelling",
            "Arnis stick yoga & guided forest bathing",
            "Wholesome local farm-to-table lunch",
            "Kawa bath with complimentary coconut treat",
            "Tuob with coconut charcoal & Hilot + tea tasting",
            "Tacsyapo wall reflection activity"
        ],
    };
    if (pkg?.id && presetInclusions[pkg.id]) return presetInclusions[pkg.id];
    return [
        "Accredited local eco-guide & safety steward",
        "Quezon conservation & entry fees included",
        "Farm-to-table refreshments & herbal detox"
    ];
};

export const getPackageItinerary = (pkg) => {
    const presetItineraries = {
        1: [
            {
                time: "Day 1",
                title: "Tangan ni Ama: Grounding and Cleansing",
                desc: "7 AM Herbal Tea / Coconut Charcoal Detox Drink. Mt. Banahaw Guided Trek with Folklore Storytelling and Pamumuwesto. Wholesome Lunch. Forest Bathing. 2 PM Sta. Lucia Falls Water Meditation & Cleansing with Coconut Treat. 3:30 PM Transfer to Banahaw Circle Nature Retreat. Nature Sound Bathing & Meditation. Dinner. Bonfire Gathering & Pakikipagkapwa Circle."
            },
            {
                time: "Day 2",
                title: "Kalinga ni Inay: Nurturing and Cultural Healing",
                desc: "Audio-Visual Cultural Immersion with Herbal Detox. Arnis Stick Yoga with Nature Dawn Chorus. Immersive Organic Farm to Table Day Tour Activity with Lunch at FarmKO. Tuob with Coconut Charcoal & Traditional Hilot Session. Herbal Tea & Cultural Story Circle with Sound Bathing. Dinner. Stargazing Activity (or Rain Meditation / Seasonal Firefly Watching)."
            },
            {
                time: "Day 3",
                title: "Yapak ni Bunso: Integration and Release",
                desc: "Banahaw Sunrise Breakfast. Restorative Kawa Bath. Tacsyapo Wall Reflection Activity. Optional: Baybayin Affirmation & Tree Planting Activity."
            }
        ],
        2: [
            {
                time: "Day 1",
                title: "Sandigan kay Kuya: Protection and Connection",
                desc: "7 AM Herbal Tea / Coconut Charcoal Detox Drink. Arnis Stick Yoga. Mt. Banahaw Guided Forest Bathing with Folklore Storytelling & Pamumuwesto. Lunch. 2 PM Sta. Lucia Falls Water Meditation & Cleansing with Coconut Treat. Tuob with Coconut Charcoal and Traditional Hilot. 4 PM Transfer to Banahaw Circle Nature Retreat. Dinner. Bonfire Gathering & Cultural Story Circle (Alternatives: Stargazing, Rain Meditation, Firefly Watching)."
            },
            {
                time: "Day 2",
                title: "Paghilom kay Ate: Healing and Renewal",
                desc: "Audio-Visual Cultural Immersion with Herbal Detox Drink. Restorative Kawa Bath. Tacsyapo Wall Reflection Activity. Immersive Organic Farm to Table Activity & Lunch. Optional: Baybayin Affirmation & Tree Planting Activity."
            }
        ],
        3: [
            {
                time: "Morning",
                title: "Sulyap ng Tahanan: Arrival and Forest Immersion",
                desc: "7 AM Herbal Tea or Coconut Charcoal Detox Welcome Drink. Mt. Banahaw Guided Trek with Folklore Storytelling. Arnis Stick Yoga Session. Forest Bathing. Wholesome Farm Lunch."
            },
            {
                time: "Afternoon",
                title: "Banahaw Circle Retreat and Ancestral Hilot",
                desc: "Transfer to Banahaw Circle Nature Retreat. Kawa Bath with Complimentary Coconut Treat. Tuob with Coconut Charcoal and Traditional Hilot Session + Tea Tasting. Tacsyapo Wall Reflection Activity. Optional: Baybayin Affirmation & Tree Planting."
            }
        ]
    };
    if (pkg?.id && presetItineraries[pkg.id]) return presetItineraries[pkg.id];
    return [
        { time: "Start", title: "Basecamp Arrival & Briefing", desc: `Welcome to Sta. Lucia/Dolores, Quezon.` },
        { time: "Core", title: "Guided Immersion", desc: pkg?.desc || "Experience the natural healing of Mount Banahaw." },
        { time: "Close", title: "Integration & Send-Off", desc: "Closing moments, local refreshments, and return travel assistance." }
    ];
};

/* Map package id to its pair of local images */
const PKG_IMAGES = {
    1: { hero: kapwa1,    detail: kapwa2    },
    2: { hero: ugnayan1,  detail: ugnayan2  },
    3: { hero: samasama1, detail: samasama2 },
};

/* ─── Page component ────────────────────────────────────────────────────── */

export default function Packages() {
    const navigate = useNavigate();
    const { packages } = useData();

    const [searchQuery, setSearchQuery]           = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [sortBy, setSortBy]                     = useState("recommended");
    const [activeModalPackage, setActiveModalPackage] = useState(null);
    const [openFaqIndex, setOpenFaqIndex]         = useState(null);

    /* Escape closes modal */
    useEffect(() => {
        const handleKeyDown = (e) => { if (e.key === "Escape") setActiveModalPackage(null); };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    const categories = [
        { id: "all",       label: "All (3)"       },
        { id: "day",       label: "Day Tour"       },
        { id: "overnight", label: "Overnight"      },
    ];

    const filteredPackages = useMemo(() => {
        return packages
            .filter((pkg) => {
                const query = searchQuery.trim().toLowerCase();
                const matchesSearch =
                    !query ||
                    pkg.title?.toLowerCase().includes(query) ||
                    pkg.desc?.toLowerCase().includes(query) ||
                    pkg.duration?.toLowerCase().includes(query) ||
                    pkg.group?.toLowerCase().includes(query);
                if (!matchesSearch) return false;
                if (selectedCategory === "all") return true;
                if (selectedCategory === "day")
                    return pkg.duration?.toLowerCase().includes("day tour") ||
                           pkg.duration?.toLowerCase().includes("day trip") ||
                           pkg.duration?.toLowerCase().includes("hour");
                if (selectedCategory === "overnight")
                    return pkg.duration?.toLowerCase().includes("night") ||
                           pkg.duration?.toLowerCase().includes("days");
                return true;
            })
            .sort((a, b) => {
                if (sortBy === "price-asc")  return Number(a.price) - Number(b.price);
                if (sortBy === "price-desc") return Number(b.price) - Number(a.price);
                if (sortBy === "duration")   return (a.duration || "").localeCompare(b.duration || "");
                return (a.id || 0) - (b.id || 0);
            });
    }, [packages, searchQuery, selectedCategory, sortBy]);

    const handleBookNow = (pkg) => navigate('/booking', { state: { selectedPackage: pkg } });
    const toggleFaq = (index) => setOpenFaqIndex(openFaqIndex === index ? null : index);

    const faqs = [
        {
            q: "What makes Tahak's three packages distinct?",
            a: "Kapwa (3D2N), Ugnayan (2D1N), and Sama-Sama (Day Tour) bring together Tuob, Hilot, Kawa Bath, Arnis Yoga, community storytelling, and nature immersion around Mount Banahaw in Dolores and Sta. Lucia, Quezon."
        },
        {
            q: "How does booking work?",
            a: "Submitting a booking inquiry reserves your requested dates with no immediate payment. Our Dolores guide team checks availability at Banahaw Circle Nature Retreat, coordinates with organic farming partners, and returns a personalized itinerary and quote within 24 hours."
        },
        {
            q: "Are the optional activities included?",
            a: "Baybayin Affirmation and native Tree Planting can be added to any package on request during booking. Our guides prepare seedlings and calligraphy materials for your group."
        },
        {
            q: "What should I pack?",
            a: "Trail shoes with good grip, light breathable cotton wear, swimwear for Sta. Lucia Falls and Kawa baths, a refillable flask, and a light jacket for cool mountain evenings."
        }
    ];

    /* Scroll-reveal refs */
    const [itinRef, itinInView] = useInView({ threshold: 0.12 });
    const [faqRef,  faqInView]  = useInView({ threshold: 0.12 });

    return (
        <div className="bg-background min-h-screen flex flex-col font-primary-text [&_button]:min-h-11 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-primary [&_button:focus-visible]:outline-offset-2 [&_button:active]:opacity-90 [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-55 [&_input]:min-h-11 [&_select]:min-h-11 [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-primary [&_input:focus-visible]:outline-offset-2 [&_select:focus-visible]:outline-2 [&_select:focus-visible]:outline-primary [&_select:focus-visible]:outline-offset-2">
            <Header />

            {/* ══════════════════════════════════════════════════════════════
                SECTION 1 — Index Hero
                The package trio IS the visual. Head above, small.
                Posture: Index — head small, content is the page's reason.
            ══════════════════════════════════════════════════════════════ */}
            <main id="main-content" className="flex-1">
                <section className="pt-28 md:pt-36 pb-0 px-6 md:px-10"
                         style={{ maxWidth: "var(--container)", margin: "0 auto", width: "100%" }}>

                    {/* Head block — left-aligned, small above the index */}
                    <div className="mb-8 md:mb-10 max-w-2xl">
                        <h1 className="font-primary-title text-accent"
                            style={{
                                fontSize: "var(--text-display-s)",
                                lineHeight: 1.1,
                                letterSpacing: "var(--tracking-display)",
                                textWrap: "balance",
                                overflowWrap: "break-word",
                                minWidth: 0
                            }}>
                            Three journeys into Banahaw
                        </h1>
                        <p className="text-primary-text-color mt-3 leading-relaxed"
                           style={{ fontSize: "var(--text-lead)", maxWidth: "52ch" }}>
                            Hilot, Kawa soaks, forest bathing, and FarmKO meals on Mount Banahaw.
                        </p>
                    </div>

                    {/* Filter bar */}
                    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-6"
                         style={{ paddingBottom: "var(--space-xs)" }}>
                        <div className="flex items-center gap-2 flex-wrap">
                            {categories.map((cat) => {
                                const isActive = selectedCategory === cat.id;
                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setSelectedCategory(cat.id)}
                                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer
                                            ${isActive
                                                ? "bg-primary text-white"
                                                : "bg-surface text-accent border border-border hover:bg-primary/10"}`}
                                        style={{
                                            transitionProperty: "background-color, color",
                                            transitionDuration: "var(--dur-short)"
                                        }}
                                    >
                                        {cat.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex items-center gap-3">
                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/70" size={16} aria-hidden="true" />
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search packages"
                                    aria-label="Search packages"
                                    className="pl-9 pr-8 py-2 bg-surface border border-border rounded-xl text-sm text-primary-text-color placeholder:text-primary-text-color/45"
                                    style={{
                                        width: "14rem",
                                        transitionProperty: "border-color",
                                        transitionDuration: "var(--dur-short)"
                                    }}
                                    onFocus={(e) => { e.currentTarget.style.borderColor = "var(--color-primary)"; }}
                                    onBlur={(e)  => { e.currentTarget.style.borderColor = ""; }}
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-primary-text-color/40 hover:text-accent cursor-pointer"
                                        aria-label="Clear search"
                                        style={{ transitionProperty: "color", transitionDuration: "var(--dur-micro)" }}
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>

                            {/* Sort */}
                            <label htmlFor="package-sort" className="sr-only">Sort by</label>
                            <div className="flex items-center gap-1.5 text-sm text-accent">
                                <SlidersHorizontal size={14} className="text-primary" aria-hidden="true" />
                                <select
                                    id="package-sort"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="bg-surface border border-border rounded-xl px-3 py-2 text-sm font-medium text-accent cursor-pointer"
                                >
                                    <option value="recommended">Featured</option>
                                    <option value="price-asc">Price: low to high</option>
                                    <option value="price-desc">Price: high to low</option>
                                    <option value="duration">Duration</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Results line + reset */}
                    <div className="flex items-center justify-between mb-6"
                         style={{ paddingBottom: "var(--space-xs)" }}>
                        <p className="text-sm text-primary-text-color/70">
                            {filteredPackages.length} of {packages.length} packages
                        </p>
                        {(searchQuery || selectedCategory !== "all" || sortBy !== "recommended") && (
                            <button
                                type="button"
                                onClick={() => { setSearchQuery(""); setSelectedCategory("all"); setSortBy("recommended"); }}
                                className="text-sm font-semibold text-primary hover:text-accent underline cursor-pointer"
                                style={{ transitionProperty: "color", transitionDuration: "var(--dur-micro)" }}
                            >
                                Reset
                            </button>
                        )}
                    </div>

                    {/* Empty state */}
                    {filteredPackages.length === 0 && (
                        <div className="bg-surface rounded-3xl p-10 text-center border border-border shadow-sm max-w-lg mx-auto"
                             style={{ marginBottom: "var(--section-gap)" }}>
                            <Search size={28} className="text-primary mx-auto mb-3" aria-hidden="true" />
                            <h2 className="font-primary-title text-accent mb-2"
                                style={{ fontSize: "var(--text-title)" }}>
                                No matching packages
                            </h2>
                            <p className="text-sm text-primary-text-color/70 mb-6">
                                Try searching for Kapwa, Ugnayan, or Sama-Sama.
                            </p>
                            <button
                                type="button"
                                onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }}
                                className="bg-primary text-white px-6 py-2.5 rounded-full font-bold text-sm cursor-pointer hover:bg-accent"
                                style={{ transitionProperty: "background-color", transitionDuration: "var(--dur-short)" }}
                            >
                                Show all packages
                            </button>
                        </div>
                    )}

                    {/* Package index cards — the page's visual mass */}
                    {filteredPackages.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
                             style={{ marginBottom: "var(--section-gap)" }}>
                            {filteredPackages.map((pkg, i) => {
                                const imgs      = PKG_IMAGES[pkg.id] || { hero: samasama1 };
                                const inclusions = getPackageInclusions(pkg);
                                const category  = getPackageCategory(pkg);

                                return (
                                    <article
                                        key={pkg.id || i}
                                        className="bg-surface rounded-3xl overflow-hidden border border-border flex flex-col group"
                                        style={{
                                            boxShadow: "0 1px 2px oklch(20% 0.01 150 / 0.06)",
                                            transitionProperty: "box-shadow, transform",
                                            transitionDuration: "var(--dur-short)",
                                            transitionTimingFunction: "var(--ease-out)"
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.boxShadow = "0 8px 32px oklch(20% 0.01 150 / 0.14)";
                                            e.currentTarget.style.transform = "translateY(-3px)";
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.boxShadow = "0 1px 2px oklch(20% 0.01 150 / 0.06)";
                                            e.currentTarget.style.transform = "";
                                        }}
                                    >
                                        {/* Photo — 480px, user's own image */}
                                        <div
                                            className="relative overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                                            style={{ height: "clamp(220px, 30vw, 480px)" }}
                                            onClick={() => setActiveModalPackage(pkg)}
                                            role="button"
                                            tabIndex={0}
                                            aria-label={`View full itinerary for ${pkg.title}`}
                                            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActiveModalPackage(pkg); } }}
                                        >
                                            <img
                                                src={imgs.hero}
                                                alt={pkg.title}
                                                loading={i === 0 ? "eager" : "lazy"}
                                                fetchPriority={i === 0 ? "high" : "auto"}
                                                width="800"
                                                height="600"
                                                className="w-full h-full object-cover"
                                                style={{ transitionProperty: "transform", transitionDuration: "600ms" }}
                                            />
                                            {/* Scrim for bottom text legibility — behind-text side only */}
                                            <div
                                                className="absolute inset-x-0 bottom-0 pointer-events-none"
                                                style={{
                                                    height: "60%",
                                                    background: "linear-gradient(to top, oklch(20% 0.015 155 / 0.75), transparent)"
                                                }}
                                                aria-hidden="true"
                                            />
                                            {/* Price — bottom left over scrim */}
                                            <div className="absolute bottom-4 left-4 text-white">
                                                <span className="font-primary-title"
                                                      style={{ fontSize: "var(--text-title)", lineHeight: 1 }}>
                                                    ₱{Number(pkg.price).toLocaleString()}
                                                </span>
                                                <span className="text-sm opacity-80 ml-1">/ pax</span>
                                            </div>
                                            {/* Category — bottom right */}
                                            <div className="absolute bottom-4 right-4"
                                                 style={{ fontSize: "var(--text-sm)", color: "oklch(95% 0.01 155)" }}>
                                                {category}
                                            </div>
                                        </div>

                                        {/* Card body */}
                                        <div className="p-6 flex-1 flex flex-col justify-between">
                                            <div>
                                                {/* Meta row */}
                                                <div className="flex flex-wrap gap-3 mb-3"
                                                     style={{ color: "var(--color-primary)", fontSize: "var(--text-sm)" }}>
                                                    <span className="flex items-center gap-1.5">
                                                        <Clock size={13} aria-hidden="true" />
                                                        {pkg.duration}
                                                    </span>
                                                    <span className="flex items-center gap-1.5">
                                                        <Users size={13} aria-hidden="true" />
                                                        {pkg.group}
                                                    </span>
                                                </div>

                                                {/* Title */}
                                                <h2
                                                    className="font-primary-title text-accent cursor-pointer mb-2"
                                                    style={{
                                                        fontSize: "var(--text-title)",
                                                        lineHeight: 1.2,
                                                        textWrap: "balance",
                                                        overflowWrap: "break-word",
                                                        minWidth: 0,
                                                        transitionProperty: "color",
                                                        transitionDuration: "var(--dur-micro)"
                                                    }}
                                                    onClick={() => setActiveModalPackage(pkg)}
                                                    tabIndex={0}
                                                    onKeyDown={(e) => { if (e.key === "Enter") setActiveModalPackage(pkg); }}
                                                    onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-primary)"; }}
                                                    onMouseLeave={(e) => { e.currentTarget.style.color = ""; }}
                                                >
                                                    {pkg.title}
                                                </h2>

                                                <p className="text-primary-text-color/75 mb-4 line-clamp-2 leading-relaxed"
                                                   style={{ fontSize: "var(--text-sm)" }}>
                                                    {pkg.desc}
                                                </p>

                                                {/* Top 3 inclusions */}
                                                <ul className="space-y-1.5 mb-5"
                                                    style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-md)" }}>
                                                    {inclusions.slice(0, 3).map((item, idx) => (
                                                        <li key={idx} className="flex items-start gap-2 text-primary-text-color/80"
                                                            style={{ fontSize: "var(--text-sm)" }}>
                                                            <Check size={13} className="text-primary mt-0.5 shrink-0" aria-hidden="true" />
                                                            <span className="line-clamp-1">{item}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex gap-2.5"
                                                 style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-md)" }}>
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveModalPackage(pkg)}
                                                    className="flex-1 py-2.5 px-3 border border-border text-accent font-semibold rounded-full text-sm cursor-pointer"
                                                    style={{
                                                        transitionProperty: "background-color, border-color",
                                                        transitionDuration: "var(--dur-short)",
                                                        backgroundColor: "var(--color-background)"
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.backgroundColor = "var(--color-surface)";
                                                        e.currentTarget.style.borderColor = "var(--color-primary)";
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.backgroundColor = "var(--color-background)";
                                                        e.currentTarget.style.borderColor = "";
                                                    }}
                                                >
                                                    Full itinerary
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleBookNow(pkg)}
                                                    className="flex-1 py-2.5 px-4 bg-primary text-white font-bold rounded-full text-sm cursor-pointer flex items-center justify-center gap-1.5"
                                                    style={{
                                                        transitionProperty: "background-color, transform",
                                                        transitionDuration: "var(--dur-short)"
                                                    }}
                                                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--color-accent)"; }}
                                                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = ""; e.currentTarget.style.transform = ""; }}
                                                    onMouseDown={(e)  => { e.currentTarget.style.transform = "scale(0.96)"; }}
                                                    onMouseUp={(e)    => { e.currentTarget.style.transform = ""; }}
                                                >
                                                    Book now
                                                    <ArrowRight size={13} aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* ══════════════════════════════════════════════════════════
                    SECTION 2 — Itinerary Rows
                    Composition: Rows — a vertical run of full-width timeline
                    rows parted by hairlines. Left-biased.
                ══════════════════════════════════════════════════════════ */}
                <section
                    ref={itinRef}
                    className={itinInView ? "animate__animated animate__fadeIn" : ""}
                    style={{
                        backgroundColor: "var(--color-surface)",
                        paddingTop: "var(--section-gap-s)",
                        paddingBottom: "var(--section-gap-s)"
                    }}
                    aria-label="Detailed itinerary"
                >
                    <div className="px-6 md:px-10"
                         style={{ maxWidth: "var(--container)", margin: "0 auto", width: "100%" }}>

                        <h2
                            className="font-primary-title text-accent"
                            style={{
                                fontSize: "var(--text-section)",
                                lineHeight: 1.1,
                                letterSpacing: "var(--tracking-display)",
                                textWrap: "balance",
                                overflowWrap: "break-word",
                                minWidth: 0,
                                marginBottom: "var(--space-sm)"
                            }}>
                            What each day holds
                        </h2>
                        <p className="text-primary-text-color/75 leading-relaxed"
                           style={{ fontSize: "var(--text-lead)", maxWidth: "50ch", marginBottom: "var(--space-2xl)" }}>
                            Itineraries shaped by Mount Banahaw and the season.
                        </p>

                        {/* Rows composition — one package per pair of rows */}
                        <div>
                            {packages.map((pkg, pIdx) => {
                                const itinerary = getPackageItinerary(pkg);
                                const imgs      = PKG_IMAGES[pkg.id] || { detail: samasama2 };
                                const isLast    = pIdx === packages.length - 1;

                                return (
                                    <div
                                        key={pkg.id || pIdx}
                                        style={{
                                            borderTop: "1px solid var(--color-border)",
                                            paddingTop: "var(--space-2xl)",
                                            paddingBottom: isLast ? 0 : "var(--space-2xl)"
                                        }}
                                    >
                                        {/* Package name + meta row */}
                                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-8">
                                            <div className="lg:col-span-5">
                                                <p className="text-primary font-semibold mb-1"
                                                   style={{ fontSize: "var(--text-sm)" }}>
                                                    {getPackageCategory(pkg)}: ₱{Number(pkg.price).toLocaleString()} / pax
                                                </p>
                                                <h3
                                                    className="font-primary-title text-accent"
                                                    style={{
                                                        fontSize: "clamp(1.4rem, 2vw + 0.5rem, 2.2rem)",
                                                        lineHeight: 1.15,
                                                        textWrap: "balance",
                                                        overflowWrap: "break-word",
                                                        minWidth: 0
                                                    }}>
                                                    {pkg.title}
                                                </h3>
                                                <p className="text-primary-text-color/70 mt-2 leading-relaxed"
                                                   style={{ fontSize: "var(--text-sm)", maxWidth: "44ch" }}>
                                                    {pkg.desc}
                                                </p>
                                            </div>
                                            <div className="lg:col-span-7">
                                                <img
                                                    src={imgs.detail}
                                                    alt={`${pkg.title} scene`}
                                                    loading="lazy"
                                                    width="800"
                                                    height="450"
                                                    className="w-full object-cover rounded-2xl"
                                                    style={{
                                                        aspectRatio: "16/9",
                                                        imageRendering: "auto"
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {/* Timeline steps */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {itinerary.map((step, sIdx) => (
                                                <div
                                                    key={sIdx}
                                                    className="rounded-2xl"
                                                    style={{
                                                        backgroundColor: "var(--color-background)",
                                                        padding: "var(--space-lg)"
                                                    }}
                                                >
                                                    <p className="text-primary font-semibold mb-1"
                                                       style={{ fontSize: "var(--text-sm)" }}>
                                                        {step.time}
                                                    </p>
                                                    <p className="font-semibold text-accent mb-2"
                                                       style={{ fontSize: "var(--text-md)", lineHeight: 1.3 }}>
                                                        {step.title}
                                                    </p>
                                                    <p className="text-primary-text-color/70 leading-relaxed"
                                                       style={{ fontSize: "var(--text-sm)" }}>
                                                        {step.desc}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Book this package */}
                                        <div style={{ marginTop: "var(--space-lg)" }}>
                                            <button
                                                type="button"
                                                onClick={() => handleBookNow(pkg)}
                                                className="bg-primary text-white font-bold rounded-full cursor-pointer inline-flex items-center gap-2"
                                                style={{
                                                    fontSize: "var(--text-sm)",
                                                    padding: "var(--space-sm) var(--space-xl)",
                                                    transitionProperty: "background-color, transform",
                                                    transitionDuration: "var(--dur-short)"
                                                }}
                                                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--color-accent)"; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = ""; e.currentTarget.style.transform = ""; }}
                                                onMouseDown={(e)  => { e.currentTarget.style.transform = "scale(0.96)"; }}
                                                onMouseUp={(e)    => { e.currentTarget.style.transform = ""; }}
                                            >
                                                Book {pkg.title}
                                                <ArrowRight size={14} aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════════════════════════
                    SECTION 3 — FAQ Rows
                    Composition: Rows — head on left, accordion on right
                ══════════════════════════════════════════════════════════ */}
                <section
                    ref={faqRef}
                    className={faqInView ? "animate__animated animate__fadeIn" : ""}
                    style={{
                        backgroundColor: "var(--color-surface)",
                        paddingTop: "var(--section-gap-s)",
                        paddingBottom: "var(--section-gap-s)"
                    }}
                    aria-label="Frequently asked questions"
                >
                    <div className="px-6 md:px-10"
                         style={{ maxWidth: "var(--container)", margin: "0 auto", width: "100%" }}>
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            {/* Head on 1–4 */}
                            <div className="lg:col-span-4">
                                <h2
                                    className="font-primary-title text-accent"
                                    style={{
                                        fontSize: "var(--text-section)",
                                        lineHeight: 1.1,
                                        letterSpacing: "var(--tracking-display)",
                                        textWrap: "balance",
                                        overflowWrap: "break-word",
                                        minWidth: 0,
                                        marginBottom: "var(--space-md)"
                                    }}>
                                    Before you book
                                </h2>
                                <p className="text-primary-text-color/70 leading-relaxed"
                                   style={{ fontSize: "var(--text-md)", maxWidth: "30ch" }}>
                                    Answers for first-time guests.
                                </p>
                            </div>

                            {/* Accordion on 5–12 */}
                            <div className="lg:col-span-8">
                                <dl className="space-y-0"
                                    style={{ borderTop: "1px solid var(--color-border)" }}>
                                    {faqs.map((faq, idx) => {
                                        const isOpen = openFaqIndex === idx;
                                        return (
                                            <div
                                                key={idx}
                                                style={{ borderBottom: "1px solid var(--color-border)" }}
                                            >
                                                <dt>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleFaq(idx)}
                                                        aria-expanded={isOpen}
                                                        className="w-full text-left flex items-center justify-between gap-4 cursor-pointer text-accent font-semibold"
                                                        style={{
                                                            fontSize: "var(--text-md)",
                                                            padding: "var(--space-lg) 0",
                                                            background: "none",
                                                            border: "none",
                                                            transitionProperty: "color",
                                                            transitionDuration: "var(--dur-micro)"
                                                        }}
                                                    >
                                                        <span>{faq.q}</span>
                                                        <span className="shrink-0 text-primary"
                                                              style={{
                                                                  transitionProperty: "transform",
                                                                  transitionDuration: "var(--dur-short)",
                                                                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)"
                                                              }}
                                                              aria-hidden="true">
                                                            <ChevronDown size={18} />
                                                        </span>
                                                    </button>
                                                </dt>
                                                {isOpen && (
                                                    <dd className="text-primary-text-color/75 leading-relaxed"
                                                        style={{
                                                            fontSize: "var(--text-sm)",
                                                            paddingBottom: "var(--space-lg)"
                                                        }}>
                                                        {faq.a}
                                                    </dd>
                                                )}
                                            </div>
                                        );
                                    })}
                                </dl>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════════════════════════
                    SECTION 4 — Custom builder split
                    Composition: Split — text left, action right
                ══════════════════════════════════════════════════════════ */}
                <section
                    style={{
                        backgroundColor: "var(--color-background)",
                        paddingTop: "var(--section-gap-s)",
                        paddingBottom: "var(--section-gap-s)"
                    }}
                    aria-label="Custom package builder"
                >
                    <div className="px-6 md:px-10"
                         style={{ maxWidth: "var(--container)", margin: "0 auto", width: "100%" }}>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                            <div>
                                <h2
                                    className="font-primary-title text-accent"
                                    style={{
                                        fontSize: "var(--text-section)",
                                        lineHeight: 1.1,
                                        letterSpacing: "var(--tracking-display)",
                                        textWrap: "balance",
                                        overflowWrap: "break-word",
                                        minWidth: 0,
                                        marginBottom: "var(--space-md)"
                                    }}>
                                    Build your own experience
                                </h2>
                                <p className="text-primary-text-color/75 leading-relaxed"
                                   style={{ fontSize: "var(--text-lead)", maxWidth: "46ch", marginBottom: "var(--space-xl)" }}>
                                    Pick the exact rituals your group wants: Hilot, cold waterfall swims, mountain tea, and FarmKO meals. Live pricing for any group size.
                                </p>
                                <div className="flex flex-wrap gap-3">
                                    <button
                                        type="button"
                                        onClick={() => navigate('/create')}
                                        className="bg-primary text-white font-bold rounded-full cursor-pointer inline-flex items-center gap-2"
                                        style={{
                                            fontSize: "var(--text-sm)",
                                            padding: "var(--space-sm) var(--space-xl)",
                                            transitionProperty: "background-color, transform",
                                            transitionDuration: "var(--dur-short)"
                                        }}
                                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--color-accent)"; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = ""; e.currentTarget.style.transform = ""; }}
                                        onMouseDown={(e)  => { e.currentTarget.style.transform = "scale(0.96)"; }}
                                        onMouseUp={(e)    => { e.currentTarget.style.transform = ""; }}
                                    >
                                        <Compass size={16} aria-hidden="true" />
                                        Start building
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => navigate('/booking')}
                                        className="border border-border text-accent font-semibold rounded-full cursor-pointer inline-flex items-center gap-2"
                                        style={{
                                            fontSize: "var(--text-sm)",
                                            padding: "var(--space-sm) var(--space-xl)",
                                            backgroundColor: "var(--color-surface)",
                                            transitionProperty: "border-color, background-color",
                                            transitionDuration: "var(--dur-short)"
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.borderColor = "var(--color-primary)";
                                            e.currentTarget.style.backgroundColor = "var(--color-background)";
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.borderColor = "";
                                            e.currentTarget.style.backgroundColor = "var(--color-surface)";
                                        }}
                                    >
                                        Request a group quote
                                    </button>
                                </div>
                            </div>

                            {/* Right: inclusions visual — a well listing the add-ons */}
                            <div className="rounded-3xl"
                                 style={{
                                     backgroundColor: "var(--color-surface)",
                                     border: "1px solid var(--color-border)",
                                     padding: "var(--space-2xl)"
                                 }}>
                                <p className="font-semibold text-accent mb-4"
                                   style={{ fontSize: "var(--text-md)" }}>
                                    Optional enrichments on any package
                                </p>
                                <ul className="space-y-3">
                                    {[
                                        { icon: Sparkles,  text: "Baybayin Affirmation — calligraphy of your chosen word" },
                                        { icon: TreePine,  text: "Native Tree Planting — take a seedling home" },
                                        { icon: CalendarCheck, text: "Flexible reschedule — change your dates at no fee" }
                                    ].map(({ icon, text }, idx) => (
                                        <li key={idx} className="flex items-start gap-3 text-primary-text-color/80"
                                            style={{ fontSize: "var(--text-sm)" }}>
                                            {createElement(icon, { size: 16, className: "text-primary mt-0.5 shrink-0", "aria-hidden": true })}
                                            {text}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

            </main>

            {/* ══════════════════════════════════════════════════════════
                MODAL — Itinerary quick-view (wiring unchanged)
            ══════════════════════════════════════════════════════════ */}
            {activeModalPackage && (() => {
                const imgs      = PKG_IMAGES[activeModalPackage.id] || { hero: samasama1 };
                const inclusions = getPackageInclusions(activeModalPackage);
                const itinerary  = getPackageItinerary(activeModalPackage);
                return (
                    <div
                        className="fixed inset-0 z-[1200] flex items-center justify-center p-3 sm:p-6 md:p-8 overflow-y-auto animate__animated animate__fadeIn"
                        style={{ zIndex: "var(--z-modal, 1200)", backgroundColor: "oklch(20% 0.015 155 / 0.65)", backdropFilter: "blur(6px)" }}
                        onClick={() => setActiveModalPackage(null)}
                    >
                        <div
                        className="bg-surface rounded-3xl w-full max-w-5xl xl:max-w-7xl overflow-hidden flex flex-col my-auto border border-border shadow-2xl relative"
                            style={{
                                maxHeight: "min(92dvh, 900px)",
                                boxShadow: "0 24px 64px oklch(20% 0.015 155 / 0.35)"
                            }}
                            onClick={(e) => e.stopPropagation()}
                            role="dialog"
                            aria-modal="true"
                            aria-label={`Itinerary for ${activeModalPackage.title}`}
                        >
                            {/* Close Button - strictly above header and visible */}
                            <button
                                type="button"
                                onClick={() => setActiveModalPackage(null)}
                                className="absolute top-4 right-4 z-30 cursor-pointer w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md border border-white/20 shadow-lg transition-all transform hover:scale-105 active:scale-95"
                                aria-label="Close modal"
                            >
                                <X size={18} />
                            </button>

                            {/* Landscape Hero Banner with Retained Image */}
                            <div className="relative shrink-0 w-full overflow-hidden" style={{ height: "clamp(160px, 20vw, 220px)" }}>
                                <img
                                    src={imgs.hero}
                                    alt={activeModalPackage.title}
                                    loading="lazy"
                                    width="1200"
                                    height="400"
                                    className="w-full h-full object-cover"
                                />
                                <div
                                    className="absolute inset-0 pointer-events-none bg-gradient-to-t from-accent/95 via-accent/60 to-black/30"
                                    aria-hidden="true"
                                />
                                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 md:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
                                    <div className="max-w-2xl">
                                        <div className="flex flex-wrap items-center gap-2 mb-2">
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-md border border-white/30 text-emerald-100">
                                                {getPackageCategory(activeModalPackage)}
                                            </span>
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-black/30 backdrop-blur-md text-emerald-100 flex items-center gap-1">
                                                <Clock size={12} aria-hidden="true" /> {activeModalPackage.duration}
                                            </span>
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-black/30 backdrop-blur-md text-emerald-100 flex items-center gap-1">
                                                <Users size={12} aria-hidden="true" /> {activeModalPackage.group}
                                            </span>
                                        </div>
                                        <h3 className="font-primary-title text-2xl sm:text-3xl md:text-4xl text-white font-normal drop-shadow-md leading-tight">
                                            {activeModalPackage.title}
                                        </h3>
                                    </div>
                                    <div className="text-right shrink-0 hidden sm:block">
                                        <p className="text-xs text-emerald-200/80">Starting rate</p>
                                        <p className="font-primary-title text-2xl md:text-3xl text-emerald-300 font-bold">
                                            ₱{Number(activeModalPackage.price).toLocaleString()} <span className="text-xs font-normal text-white/80">/ person</span>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Scrollable Landscape Body */}
                            <div className="min-h-0 overflow-y-auto flex-1 p-5 sm:p-7 md:p-8 space-y-6">
                                {/* Top Info Grid: Overview & What's Included */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-6 border-b border-border">
                                    <div className="lg:col-span-1">
                                        <p className="font-semibold text-accent text-base mb-2">
                                            Retreat Overview
                                        </p>
                                        <p className="text-xs sm:text-sm text-primary-text-color/75 leading-relaxed">
                                            {activeModalPackage.desc}
                                        </p>
                                        <div className="mt-4 p-3 rounded-2xl bg-background border border-border flex items-start gap-2.5 text-xs text-primary-text-color/75">
                                            <Sparkles size={14} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
                                            <span>Baybayin Affirmation and Tree Planting can be added on request during booking.</span>
                                        </div>
                                    </div>
                                    <div className="lg:col-span-2">
                                        <p className="font-semibold text-accent text-base mb-2.5">
                                            What&#8217;s Included
                                        </p>
                                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {inclusions.map((inc, idx) => (
                                                <li
                                                    key={idx}
                                                    className="flex items-start gap-2 text-xs sm:text-sm text-primary-text-color/80 rounded-xl bg-background p-2.5 border border-border/60"
                                                >
                                                    <Check size={14} className="text-primary mt-0.5 shrink-0" aria-hidden="true" />
                                                    <span>{inc}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {/* Linear Days Breakdown: Left to Right */}
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <p className="font-semibold text-accent text-base sm:text-lg">
                                                Daily Breakdown &amp; Rituals
                                            </p>
                                            <p className="text-xs text-primary-text-color/60 mt-0.5">
                                                Chronological itinerary progression
                                            </p>
                                        </div>
                                        <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                                            <span>Linear flow</span>
                                            <ArrowRight size={13} aria-hidden="true" />
                                        </div>
                                    </div>

                                    {/* Linear Left-to-Right Days Grid */}
                                    <div className={`grid grid-cols-1 ${itinerary.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-4 items-stretch`}>
                                        {itinerary.map((step, sIdx) => (
                                            <div
                                                key={sIdx}
                                                className="relative flex flex-col rounded-2xl border border-border bg-background/80 p-5 shadow-sm hover:shadow-md transition-shadow"
                                            >
                                                {/* Step progress connector */}
                                                <div className="flex items-center justify-between pb-3 mb-3 border-b border-border/80">
                                                    <div className="flex items-center gap-2">
                                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-xs font-bold shadow-sm">
                                                            {sIdx + 1}
                                                        </span>
                                                        <span className="text-xs font-bold uppercase tracking-wider text-primary">
                                                            {step.time}
                                                        </span>
                                                    </div>
                                                    {sIdx < itinerary.length - 1 && (
                                                        <ArrowRight size={15} className="text-primary/40 hidden md:block" aria-hidden="true" />
                                                    )}
                                                </div>

                                                {/* Day Title */}
                                                <h5 className="font-primary-title text-sm sm:text-base font-bold text-accent mb-2 leading-snug">
                                                    {step.title}
                                                </h5>

                                                {/* Day activities narrative */}
                                                <p className="flex-1 text-xs text-primary-text-color/75 leading-relaxed">
                                                    {step.desc}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Modal footer actions */}
                            <div
                                className="shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3 p-4 sm:p-5 md:px-8 border-t border-border bg-background"
                            >
                                <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-4">
                                    <div>
                                        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-muted)" }}>Starting at</p>
                                        <p className="font-primary-title text-accent font-bold"
                                           style={{ fontSize: "clamp(1.1rem, 2vw, 1.4rem)" }}>
                                            ₱{Number(activeModalPackage.price).toLocaleString()} <span className="text-xs font-normal text-primary-text-color/70">/ person</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 w-full sm:w-auto">
                                    <button
                                        type="button"
                                        onClick={() => { setActiveModalPackage(null); navigate('/create'); }}
                                        className="flex-1 sm:flex-initial px-5 py-2.5 rounded-full border border-border bg-surface text-accent hover:border-primary text-xs sm:text-sm font-semibold transition-all cursor-pointer"
                                    >
                                        Customize Itinerary
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const pkg = activeModalPackage;
                                            setActiveModalPackage(null);
                                            handleBookNow(pkg);
                                        }}
                                        className="flex-1 sm:flex-initial px-6 py-2.5 rounded-full bg-primary hover:bg-accent text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer transform active:scale-95"
                                    >
                                        <CalendarCheck size={16} aria-hidden="true" />
                                        <span>Proceed to Book</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}

            <ContactForm />
            <Footer />
        </div>
    );
}
