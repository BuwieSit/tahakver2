import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ContactForm from "../../components/ContactForm";
import useInView from "../../hooks/useInView";
import { useData } from "../../contexts/DataContext";

// Assets
import mountain from "../../assets/mountain.jpg";
import banahawCircle from "../../assets/banahaw_circle.avif";
import peaceInNature from "../../assets/peace_in_nature.jpg";
import kalipiImage from "../../assets/KALIPI.jpg";
import labbImage from "../../assets/LABB.jpg";
import tahakTeam from "../../assets/tahak_team.png";
import trekImage from "../../assets/pictures/trek.jpg";


// Icons
import {
    ArrowRight,
    Award,
    CheckCircle2,
    ChevronRight,
    Clock,
    Compass,
    HeartHandshake,
    Leaf,
    MapPin,
    TreePine,
    Users,
} from "lucide-react";

const impactPillars = [
    {
        title: "Benefits to Nature",
        tagline: "Eco-Conservation with LABB",
        image: labbImage,
        alt: "Luntiang Alyansa para sa Bundok Banahaw (LABB)",
        desc: "Zero-trace regenerative ecotourism funding Mt. Banahaw watershed reforestation and native biodiversity protection.",
        points: [
            "Proceeds directly fund LABB conservation",
            "Strict leave-no-trace & zero single-use plastic",
            "Watershed & native flora restoration",
        ],
    },
    {
        title: "Benefits to Local Partners",
        tagline: "Fair Livelihoods & Cultural Pride",
        image: kalipiImage,
        alt: "KALIPI Women's Organization",
        desc: "Tourism revenue flowing directly to Dolores native healers, local guides, and the KALIPI women's cooperative.",
        points: [
            "Dignified income for native stewards & healers",
            "Artisanal teas & crafts with KALIPI women",
            "Living preservation of ancestral wellness",
        ],
    },
    {
        title: "Benefits to Tourists",
        tagline: "Deep Rest & Genuine Healing",
        image: trekImage,
        alt: "Mount Banahaw sacred nature trek",
        desc: "An intentional mountain haven to unplug from digital exhaustion and restore your nervous system in sacred nature.",
        points: [
            "Authentic Hilot touch & herbal Tuob relief",
            "Forest bathing along natural waterfalls",
            "Intimate group sizes for quiet reflection",
        ],
    },
];

const partners = [
    {
        name: "Banahaw Circle Nature Retreat",
        location: "Dolores, Quezon",
        description: "Our sanctuary partner providing sustainable lodging, open-air meditation spaces, and farm-to-table nourishment.",
        image: banahawCircle,
        alt: "Banahaw Circle Nature Retreat",
    },
    {
        name: "Luntiang Alyansa para sa Bundok Banahaw (LABB)",
        location: "Conservation NGO",
        description: "Guardian organization protecting Mount Banahaw National Park's biodiversity and indigenous watershed corridors.",
        image: labbImage,
        alt: "LABB environmental partner",
    },
    {
        name: "KALIPI Women's Org",
        location: "Community Cooperative",
        description: "Empowering rural women through traditional crafts, culinary heritage, and sustainable livelihood.",
        image: kalipiImage,
        alt: "KALIPI women's organization",
    },
];

export default function LandingPage() {
    const navigate = useNavigate();
    const { packages } = useData();

    const storyOptions = useMemo(() => ({ threshold: 0.15 }), []);
    const [storyRef, storyInView] = useInView(storyOptions);

    const revealOptions = useMemo(() => ({ threshold: 0.15 }), []);
    const [experiencesRef, experiencesInView] = useInView(revealOptions);
    const [impactRef, impactInView] = useInView(revealOptions);
    const [partnersRef, partnersInView] = useInView(storyOptions);

    const ctaOptions = useMemo(() => ({ threshold: 0.2 }), []);
    const [ctaRef, ctaInView] = useInView(ctaOptions);

    return (
        <div className="min-h-screen bg-background text-primary-text-color selection:bg-primary/20 selection:text-primary">
            <Header />

            <main>
                {/* ── 1. HERO ── */}
                <section className="relative flex min-h-[92vh] items-center justify-center overflow-hidden md:min-h-screen">
                    <img
                        src={mountain}
                        alt="Mount Banahaw sacred mountain mist"
                        className="absolute inset-0 z-0 h-full w-full scale-105 object-cover transition-transform duration-1000 ease-out"
                    />
                    <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-accent/50 to-accent/90" />

                    <div className="relative z-20 mx-auto flex max-w-5xl flex-col items-center px-6 pb-16 pt-24 text-center text-white md:px-12">
                        <h1 className="font-primary-title mb-2 text-6xl tracking-tight text-white drop-shadow-2xl sm:text-7xl md:text-9xl lg:text-[10rem] animate__animated animate__zoomIn">
                            TahaK
                        </h1>

                        <p className="font-primary-text mb-6 text-xl font-medium tracking-wide text-emerald-100/90 sm:text-2xl md:text-3xl animate__animated animate__fadeIn">
                            Tahanan sa Kalikasan
                        </p>

                        <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg drop-shadow-md animate__animated animate__fadeInUp">
                            Reconnect with ancestral peace on the sacred slopes of Mount Banahaw — through traditional Hilot healing, forest bathing, and regenerative ecotourism.
                        </p>

                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center animate__animated animate__fadeInUp animate__delay-1s">
                            <button
                                onClick={() => navigate("/packages")}
                                className="inline-flex items-center justify-center gap-3 rounded-full bg-primary px-8 py-4 text-base font-bold text-white shadow-2xl transition-all transform hover:scale-105 hover:bg-emerald-600 active:scale-95 cursor-pointer md:text-lg"
                            >
                                <span>Explore Packages</span>
                                <ArrowRight className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => navigate("/create")}
                                className="inline-flex items-center justify-center gap-3 rounded-full border border-white/30 bg-white/15 px-8 py-4 text-base font-bold text-white shadow-lg backdrop-blur-md transition-all transform hover:scale-105 hover:bg-white/25 active:scale-95 cursor-pointer md:text-lg"
                            >
                                <Compass className="h-5 w-5" />
                                <span>Custom Experience</span>
                            </button>
                        </div>

                        {/* Stats */}
                        <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/15 pt-10 text-center sm:grid-cols-4 md:mt-20">
                            <div>
                                <p className="font-primary-title text-2xl font-bold text-white sm:text-3xl">1st</p>
                                <p className="mt-1 text-xs text-emerald-100/65 sm:text-sm">Wellness Operator in Quezon</p>
                            </div>
                            <div>
                                <p className="font-primary-title text-2xl font-bold text-white sm:text-3xl">100%</p>
                                <p className="mt-1 text-xs text-emerald-100/65 sm:text-sm">Local Dolores Guides</p>
                            </div>
                            <div>
                                <p className="font-primary-title text-2xl font-bold text-white sm:text-3xl">Zero</p>
                                <p className="mt-1 text-xs text-emerald-100/65 sm:text-sm">Single-Use Plastic</p>
                            </div>
                            <div>
                                <p className="font-primary-title text-2xl font-bold text-white sm:text-3xl">SDG</p>
                                <p className="mt-1 text-xs text-emerald-100/65 sm:text-sm">Aligned — 3, 8 & 11</p>
                            </div>
                        </div>
                    </div>
                </section>

                <div className={`mb-12 md:mb-16 w-full text-center pt-15 ${experiencesInView ? "animate__animated animate__fadeInUp" : "opacity-0"}`}>
                    <h2 className="font-primary-title text-3xl text-accent sm:text-4xl md:text-5xl">
                        Our Healing Packages
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-primary-text-color opacity-70 md:text-base">
                        Three curated retreats on the slopes of Mount Banahaw — grounded in ancestral Hilot, Tuob, and community stewardship.
                    </p>
                </div>

                {/* ── 2. HEALING PACKAGES (Double-column cards on desktop, cards on mobile) ── */}
                <section ref={experiencesRef} className="bg-white py-12 md:py-16 overflow-hidden">
                    {/* Desktop View (lg+): Double-column cards layout [Card/Image] | Package details */}
                    <div className="hidden lg:flex lg:flex-col gap-8 max-w-6xl mx-auto px-6 lg:px-8">
                        {packages.map((pkg, index) => (
                            <article
                                key={pkg.id || pkg.title}
                                className={`group grid grid-cols-2 overflow-hidden rounded-3xl border border-border bg-white shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl ${
                                    experiencesInView ? "animate__animated animate__fadeInUp" : "opacity-0"
                                }`}
                                style={{ animationDelay: `${index * 150}ms` }}
                            >
                                {/* Left Column: [Card/Image] */}
                                <div
                                    onClick={() => navigate("/packages")}
                                    className="relative min-h-[380px] h-full overflow-hidden bg-primary/5 cursor-pointer"
                                >
                                    <img
                                        src={pkg.img}
                                        alt={pkg.title}
                                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                                    {/* Duration Badge */}
                                    <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1 text-xs font-bold text-accent shadow-sm backdrop-blur-md">
                                        <Clock className="h-3.5 w-3.5 text-primary" />
                                        <span>{pkg.duration}</span>
                                    </div>

                                    {/* Package Index Pill */}
                                    <div className="absolute right-4 top-4 rounded-full bg-black/60 backdrop-blur-md px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300 border border-white/10">
                                        Package 0{index + 1}
                                    </div>
                                </div>

                                {/* Right Column: Package details */}
                                <div className="p-8 xl:p-10 flex flex-col justify-between bg-white">
                                    <div>
                                        {/* Top Row: Group size & Price */}
                                        <div className="flex items-center justify-between gap-3 mb-3">
                                            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                                                <Users className="h-4 w-4" />
                                                <span>{pkg.group}</span>
                                            </div>
                                            <div className="rounded-full bg-primary/10 border border-primary/20 px-3.5 py-1 text-sm font-bold text-accent">
                                                ₱{Number(pkg.price).toLocaleString()} <span className="text-xs font-normal text-primary-text-color opacity-70">/ pax</span>
                                            </div>
                                        </div>

                                        {/* Title */}
                                        <h3
                                            onClick={() => navigate("/packages")}
                                            className="font-primary-title text-2xl xl:text-3xl font-bold text-accent group-hover:text-primary transition-colors cursor-pointer leading-snug mb-3"
                                        >
                                            {pkg.title}
                                        </h3>

                                        {/* Description */}
                                        <p className="text-sm leading-relaxed text-primary-text-color opacity-75 mb-6">
                                            {pkg.desc}
                                        </p>

                                        {/* Highlights / Inclusions */}
                                        <div className="flex flex-wrap gap-2 mb-6">
                                            {index === 0 && (
                                                <>
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-3 py-1.5 text-xs font-medium text-accent border border-border">
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Mt. Banahaw Guided Trek
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-3 py-1.5 text-xs font-medium text-accent border border-border">
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Tuob & Hilot Healing
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-3 py-1.5 text-xs font-medium text-accent border border-border">
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Banahaw Circle Stay
                                                    </span>
                                                </>
                                            )}
                                            {index === 1 && (
                                                <>
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-3 py-1.5 text-xs font-medium text-accent border border-border">
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Arnis Stick Yoga
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-3 py-1.5 text-xs font-medium text-accent border border-border">
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Forest Bathing & Falls
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-3 py-1.5 text-xs font-medium text-accent border border-border">
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Campfire Story Circle
                                                    </span>
                                                </>
                                            )}
                                            {index === 2 && (
                                                <>
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-3 py-1.5 text-xs font-medium text-accent border border-border">
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Mt. Banahaw Day Trek
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-3 py-1.5 text-xs font-medium text-accent border border-border">
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Kawa Bath & Hilot
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-background px-3 py-1.5 text-xs font-medium text-accent border border-border">
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Farm-to-Table Lunch
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Bottom Row: Actions */}
                                    <div className="pt-5 border-t border-border flex items-center gap-3">
                                        <button
                                            onClick={() => navigate("/packages")}
                                            className="flex-1 cursor-pointer rounded-xl border border-primary/30 py-3 px-4 text-xs xl:text-sm font-bold text-primary transition-all hover:border-primary hover:bg-primary/10 text-center"
                                        >
                                            View Itinerary
                                        </button>
                                        <button
                                            onClick={() => navigate("/booking", { state: { selectedPackage: pkg } })}
                                            className="flex-1 cursor-pointer flex items-center justify-center gap-2 rounded-xl bg-primary py-3 px-4 text-xs xl:text-sm font-bold text-white transition-all hover:bg-accent shadow-md hover:shadow-lg"
                                        >
                                            <span>Book Now</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    {/* Mobile & Tablet View (< lg): Responsive Cards */}
                    <div className="lg:hidden mx-auto max-w-7xl px-6 md:px-10">
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:gap-8">
                            {packages.map((pkg, index) => (
                                <article
                                    key={pkg.id || pkg.title}
                                    className={`group flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-xl ${
                                        experiencesInView ? "animate__animated animate__fadeInUp" : "opacity-0"
                                    }`}
                                    style={{ animationDelay: `${index * 150}ms` }}
                                >
                                    <div>
                                        <div className="relative h-72 sm:h-80 overflow-hidden bg-primary/5">
                                            <img
                                                src={pkg.img}
                                                alt={pkg.title}
                                                className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                                            <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1 text-xs font-bold text-accent shadow-sm backdrop-blur-md">
                                                <Clock className="h-3.5 w-3.5 text-primary" />
                                                <span>{pkg.duration}</span>
                                            </div>

                                            <div className="absolute bottom-4 right-4 rounded-full bg-accent/90 px-4 py-1.5 text-sm font-bold text-white shadow-lg backdrop-blur-md">
                                                ₱{Number(pkg.price).toLocaleString()} <span className="text-xs font-normal opacity-80">/ pax</span>
                                            </div>
                                        </div>

                                        <div className="p-6 md:p-7">
                                            <div className="mb-2 flex items-center gap-2 text-xs text-primary opacity-80">
                                                <Users className="h-3.5 w-3.5" />
                                                <span>{pkg.group}</span>
                                            </div>
                                            <h3 className="mb-3 font-bold text-accent text-xl transition-colors group-hover:text-primary leading-snug">
                                                {pkg.title}
                                            </h3>
                                            <p className="text-sm leading-relaxed text-primary-text-color opacity-70 line-clamp-3">
                                                {pkg.desc}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="px-6 pb-6 pt-2 md:px-7 md:pb-7 flex items-center gap-2.5">
                                        <button
                                            onClick={() => navigate("/packages")}
                                            className="flex-1 cursor-pointer rounded-xl border border-primary/30 py-3 px-3 text-xs md:text-sm font-bold text-primary transition-all hover:border-primary hover:bg-primary/10 text-center"
                                        >
                                            View Itinerary
                                        </button>
                                        <button
                                            onClick={() => navigate("/booking", { state: { selectedPackage: pkg } })}
                                            className="flex-1 cursor-pointer flex items-center justify-center gap-1.5 rounded-xl bg-primary py-3 px-3 text-xs md:text-sm font-bold text-white transition-all hover:bg-accent shadow-md"
                                        >
                                            <span>Book Now</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>

                    {/* Custom Journey Banner */}
                    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16 md:px-10">
                        <div
                            className={`flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-accent to-primary/90 p-8 text-white shadow-xl md:flex-row md:p-12 ${
                                experiencesInView ? "animate__animated animate__fadeInUp" : "opacity-0"
                            }`}
                        >
                            <div className="max-w-xl text-center md:text-left">
                                <h3 className="mb-2 font-primary-title text-2xl md:text-3xl">
                                    Want a custom itinerary for your group?
                                </h3>
                                <p className="text-sm text-white/80 md:text-base">
                                    Mix and match Forest Bathing, Hilot, and Organic dining to fit your group's needs.
                                </p>
                            </div>
                            <button
                                onClick={() => navigate("/create")}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-accent shadow-lg transition-all hover:bg-emerald-50 hover:scale-105 active:scale-95 shrink-0"
                            >
                                <Compass className="h-4 w-4 text-primary" />
                                <span>Build Your Journey</span>
                            </button>
                        </div>
                    </div>
                </section>

                {/* ── 3. WHAT IS TAHAK — condensed keypoints ── */}
                <section ref={storyRef} className="bg-background px-6 py-20 md:px-10 md:py-28">
                    <div className="mx-auto max-w-7xl">
                        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
                            {/* Image */}
                            <div className={`${storyInView ? "animate__animated animate__fadeInLeft" : "opacity-0"}`}>
                                <div className="relative">
                                    <div className="overflow-hidden rounded-3xl shadow-2xl">
                                        <img
                                            src={tahakTeam}
                                            alt="Peaceful wellness reflection in Mount Banahaw"
                                            className="h-[400px] w-full object-cover transition-transform duration-700 hover:scale-105 md:h-[480px]"
                                        />
                                    </div>
                                    {/* Floating Trust Badge */}
                                    <div className="absolute -bottom-6 -right-4 rounded-2xl border border-border bg-white/95 p-4 shadow-xl backdrop-blur-md md:-bottom-8 md:-right-8">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                <Award className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-primary">First in Quezon</p>
                                                <p className="text-xs font-bold text-accent leading-snug">Wellness Tourism Operator</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Keypoints */}
                            <div className={`${storyInView ? "animate__animated animate__fadeInRight" : "opacity-0"}`}>
                                <h2 className="font-primary-title mb-5 text-3xl leading-tight text-accent sm:text-4xl md:text-5xl">
                                    What is <span className="italic">TahaK</span>?
                                </h2>
                                <p className="mb-8 text-base leading-relaxed text-primary-text-color opacity-80 md:text-lg">
                                    <strong className="text-accent">TahaK</strong> — <em className="text-primary">Tahanan sa Kalikasan</em> — is Quezon's first wellness tour operator, born on the sacred slopes of Mount Banahaw in Dolores.
                                </p>

                                <div className="space-y-5">
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                            <Leaf className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="mb-1 font-bold text-accent">Ancestral Healing</h3>
                                            <p className="text-sm text-primary-text-color opacity-70 leading-relaxed">Hilot massage, herbal Tuob baths, and forest bathing — guided by local elders, not tourist scripts.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                            <HeartHandshake className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="mb-1 font-bold text-accent">Community First</h3>
                                            <p className="text-sm text-primary-text-color opacity-70 leading-relaxed">Every peso stays in Dolores — employing local guides, women cooperatives, and mountain stewards.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                            <TreePine className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="mb-1 font-bold text-accent">Forest Protection</h3>
                                            <p className="text-sm text-primary-text-color opacity-70 leading-relaxed">Zero single-use plastic. Every booking supports Mt. Banahaw watershed restoration with LABB.</p>
                                        </div>
                                    </div>
                                </div>

                                <Link
                                    to="/our-story"
                                    className="group mt-10 inline-flex items-center gap-2 text-sm font-bold text-primary transition-all hover:text-accent"
                                >
                                    <span>Read our full story</span>
                                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── 4. IMPACT PILLARS ── */}
                <section ref={impactRef} className="bg-white px-6 py-20 md:px-10 md:py-28">
                    <div className="mx-auto max-w-7xl">
                        <div className={`mb-12 text-center md:mb-16 ${impactInView ? "animate__animated animate__fadeInUp" : "opacity-0"}`}>
                            <h2 className="font-primary-title text-3xl text-accent sm:text-4xl md:text-5xl">
                                Impact Beyond Travel
                            </h2>
                            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-primary-text-color opacity-70 md:text-base">
                                When you heal in nature here, you protect the forest and uplift the community that welcomes you.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                            {impactPillars.map((pillar, index) => (
                                <div
                                    key={pillar.title}
                                    className={`group flex flex-col justify-between rounded-3xl border border-border bg-background p-8 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/30 md:p-10 ${
                                        impactInView ? "animate__animated animate__fadeInUp" : "opacity-0"
                                    }`}
                                    style={{ animationDelay: `${index * 150}ms` }}
                                >
                                    <div>
                                        <div className="mb-6 flex items-center justify-between">
                                            <div className="h-20 w-20 overflow-hidden rounded-2xl border-2 border-primary/20 bg-white p-1 shadow-sm transition-transform duration-300 group-hover:scale-105">
                                                <img
                                                    src={pillar.image}
                                                    alt={pillar.alt || pillar.title}
                                                    className="h-full w-full rounded-xl object-cover"
                                                />
                                            </div>
                                        </div>

                                        <h3 className="mb-1 text-xl font-bold text-accent transition-colors group-hover:text-primary md:text-2xl font-primary-title">
                                            {pillar.title}
                                        </h3>
                                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-primary">
                                            {pillar.tagline}
                                        </p>
                                        <p className="mb-6 text-sm leading-relaxed text-primary-text-color opacity-75">
                                            {pillar.desc}
                                        </p>
                                    </div>

                                    <ul className="space-y-2.5 border-t border-border pt-5">
                                        {pillar.points.map((pt, i) => (
                                            <li key={i} className="flex items-center gap-2.5 text-xs text-primary-text-color opacity-80 md:text-sm">
                                                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                                                <span>{pt}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── 5. COMMUNITY PARTNERS ── */}
                <section ref={partnersRef} className="bg-background px-6 py-20 md:px-10 md:py-28">
                    <div className="mx-auto max-w-7xl">
                        <div className={`mb-12 md:mb-16 ${partnersInView ? "animate__animated animate__fadeInUp" : "opacity-0"}`}>
                            <h2 className="font-primary-title text-3xl text-accent sm:text-4xl md:text-5xl">
                                Our Community Allies
                            </h2>
                            <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-text-color opacity-70 md:text-base">
                                TahaK is a coalition of local farming families, women cooperatives, and environmental protectors.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 md:gap-8">
                            {partners.map((partner, index) => (
                                <div
                                    key={partner.name}
                                    className={`group overflow-hidden rounded-3xl border border-border bg-white shadow-sm transition-all duration-300 hover:shadow-xl ${
                                        partnersInView ? "animate__animated animate__fadeInUp" : "opacity-0"
                                    }`}
                                    style={{ animationDelay: `${index * 150}ms` }}
                                >
                                    <div className="relative h-48 overflow-hidden">
                                        <img
                                            src={partner.image}
                                            alt={partner.alt}
                                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                        <div className="absolute bottom-3 left-4 flex items-center gap-1.5 text-xs text-white">
                                            <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                                            <span>{partner.location}</span>
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <h3 className="mb-2 font-bold text-accent text-lg">{partner.name}</h3>
                                        <p className="text-xs leading-relaxed text-primary-text-color opacity-70 md:text-sm">
                                            {partner.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-12 text-center">
                            <Link
                                to="/partners"
                                className="inline-flex items-center gap-2 rounded-full border border-primary/30 px-6 py-3 text-sm font-bold text-primary transition-all hover:border-primary hover:bg-primary/10"
                            >
                                <span>Meet all our community partners</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* ── 6. CTA ── */}
                <section ref={ctaRef} className="relative overflow-hidden bg-accent px-6 py-20 text-white md:px-10 md:py-28">
                    <div className="absolute -left-20 -top-20 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
                    <div className="absolute -bottom-20 -right-20 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />

                    <div className={`relative z-10 mx-auto max-w-3xl text-center ${ctaInView ? "animate__animated animate__zoomIn" : "opacity-0"}`}>
                        <h2 className="font-primary-title mb-5 text-3xl sm:text-4xl md:text-6xl leading-tight">
                            Ready to return home to yourself?
                        </h2>
                        <p className="mx-auto mb-10 max-w-xl text-base text-white/75 md:text-lg">
                            Book a curated package or speak with our Dolores team to craft your bespoke wellness retreat.
                        </p>

                        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                            <button
                                onClick={() => navigate("/packages")}
                                className="w-full cursor-pointer rounded-full bg-primary px-8 py-4 text-base font-bold text-white shadow-xl transition-all transform hover:scale-105 hover:bg-emerald-600 sm:w-auto md:text-lg"
                            >
                                Browse Packages
                            </button>
                            <button
                                onClick={() => navigate("/booking")}
                                className="w-full cursor-pointer rounded-full border border-white/30 bg-white/10 px-8 py-4 text-base font-bold text-white backdrop-blur-md transition-all hover:bg-white/20 sm:w-auto md:text-lg"
                            >
                                Request Group Quote
                            </button>
                        </div>
                    </div>
                </section>
            </main>

            <ContactForm />
            <Footer />
        </div>
    );
}
