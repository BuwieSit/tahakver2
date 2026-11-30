import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ContactForm from "../../components/ContactForm";
import { useData } from "../../contexts/DataContext";

// Existing page imagery
import mountain from "../../assets/mountain.jpg";
import banahawCircle from "../../assets/banahaw_circle.avif";
import kalipiImage from "../../assets/KALIPI.jpg";
import labbImage from "../../assets/LABB.jpg";
import tahakTeam from "../../assets/tahak_team.png";
import trekImage from "../../assets/pictures/trek.jpg";

import { ArrowRight, CheckCircle2, Compass, MapPin } from "lucide-react";

const packageHighlights = [
    ["Mt. Banahaw Guided Trek", "Tuob & Hilot Healing", "Banahaw Circle Stay"],
    ["Arnis Stick Yoga", "Forest Bathing & Falls", "Campfire Story Circle"],
    ["Mt. Banahaw Day Trek", "Kawa Bath & Hilot", "Farm-to-Table Lunch"],
];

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
        alt: "KALIPI Women’s Organization",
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
        description: "Guardian organization protecting Mount Banahaw National Park’s biodiversity and indigenous watershed corridors.",
        image: labbImage,
        alt: "LABB environmental partner",
    },
    {
        name: "KALIPI Women’s Org",
        location: "Community Cooperative",
        description: "Empowering rural women through traditional crafts, culinary heritage, and sustainable livelihood.",
        image: kalipiImage,
        alt: "KALIPI women’s organization",
    },
];

const trustPoints = [
    ["1st", "Wellness Operator in Quezon"],
    ["100%", "Local Dolores Guides"],
    ["Zero", "Single-Use Plastic"],
    ["SDG", "Aligned, 3, 8 & 11"],
];

export default function LandingPage() {
    const navigate = useNavigate();
    const { packages } = useData();

    return (
        <div className="landing-page min-h-screen min-w-0 bg-paper text-ink selection:bg-signal/20 selection:text-signal">
            <Header />

            <main>
                <section className="relative flex min-h-[82svh] min-w-0 items-end overflow-hidden bg-ink-2 px-6 pb-12 pt-32 text-accent-ink md:px-12 md:pb-16 lg:px-20">
                    <img
                        src={mountain}
                        alt="Mount Banahaw sacred mountain mist"
                        fetchPriority="high"
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-accent/90 via-accent/65 to-accent/45" />

                    <div className="relative z-10 mx-auto grid w-full min-w-0 max-w-7xl grid-cols-1 items-end gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(16rem,5fr)]">
                        <div className="min-w-0 max-w-3xl">
                            <h1 className="mb-3 font-primary-title text-7xl leading-none tracking-tight text-accent-ink sm:text-8xl md:text-9xl">
                                TahaK
                            </h1>
                            <p className="mb-5 text-xl text-accent-ink/90 sm:text-2xl">Tahanan sa Kalikasan</p>
                            <p className="mb-8 min-w-0 max-w-2xl break-words text-base leading-relaxed text-accent-ink/90 sm:text-lg">
                                Reconnect through traditional Hilot, forest bathing, and regenerative ecotourism on Mount Banahaw.
                            </p>
                            <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
                                <button
                                    onClick={() => navigate("/packages")}
                                    className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-signal px-7 py-3.5 text-base font-bold text-accent-ink transition-colors hover:bg-ink-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ink sm:w-auto"
                                >
                                    <span>Explore Packages</span>
                                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                                </button>
                                <button
                                    onClick={() => navigate("/create")}
                                    className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-accent-ink/70 bg-ink-2/40 px-7 py-3.5 text-base font-bold text-accent-ink transition-colors hover:bg-ink-2/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ink sm:w-auto"
                                >
                                    <Compass className="h-5 w-5" aria-hidden="true" />
                                    <span>Custom Experience</span>
                                </button>
                            </div>
                        </div>
                        <p className="hidden max-w-sm border-l border-accent-ink/60 pl-5 text-sm leading-relaxed text-accent-ink/90 lg:block">
                            Quezon’s first wellness tour operator, born on the sacred slopes of Mount Banahaw in Dolores.
                        </p>
                    </div>
                </section>

                <section className="border-b border-rule bg-paper px-6 py-8 md:px-10 md:py-10" aria-label="TahaK at a glance">
                    <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4 md:gap-8">
                        {trustPoints.map(([value, label]) => (
                            <div key={label} className="border-l border-signal/30 pl-4 md:pl-6">
                                <dt className="font-primary-title text-2xl text-ink-2 sm:text-3xl">{value}</dt>
                                <dd className="mt-1 text-sm leading-snug text-ink">{label}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section className="bg-surface px-6 py-16 md:px-10 md:py-24">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-10 flex flex-col justify-between gap-5 border-b border-rule pb-7 md:flex-row md:items-end">
                            <div>
                                <h2 className="font-primary-title text-3xl text-ink-2 sm:text-4xl md:text-5xl">Our Healing Packages</h2>
                                <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink">
                                    Three curated retreats on the slopes of Mount Banahaw, grounded in ancestral Hilot, Tuob, and community stewardship.
                                </p>
                            </div>
                            <Link to="/packages" className="inline-flex min-h-11 shrink-0 items-center gap-2 font-bold text-signal underline decoration-rule underline-offset-4 transition-colors hover:text-ink-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus">
                                View all packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </div>

                        <div className="divide-y divide-border">
                            {packages.map((pkg, index) => (
                                <article key={pkg.id || pkg.title} className="grid min-w-0 grid-cols-1 items-stretch gap-6 py-8 md:gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-10">
                                    <button
                                        type="button"
                                        onClick={() => navigate("/packages")}
                                        aria-label={`View ${pkg.title} itinerary`}
                                        className={`group relative min-h-64 cursor-pointer overflow-hidden rounded-2xl bg-paper text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus md:min-h-80 ${index === 1 ? "lg:order-2" : ""}`}
                                    >
                                        <img src={pkg.img} alt={pkg.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                                        <span className="absolute bottom-4 left-4 rounded-full bg-ink-2 px-4 py-2 text-sm font-semibold text-accent-ink">{pkg.duration}</span>
                                    </button>

                                    <div className={`flex min-w-0 flex-col justify-center py-2 ${index === 1 ? "lg:order-1" : ""}`}>
                                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                                            <span className="text-signal">{pkg.group}</span>
                                            <span className="font-bold text-ink-2">₱{Number(pkg.price).toLocaleString()} <span className="font-normal text-ink">/ pax</span></span>
                                        </div>
                                        <h3 className="mb-3 font-primary-title text-2xl leading-tight text-ink-2 sm:text-3xl">{pkg.title}</h3>
                                        <p className="mb-5 max-w-2xl text-base leading-relaxed text-ink">{pkg.desc}</p>
                                        <ul className="mb-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                            {(packageHighlights[index] || []).map((highlight) => (
                                                <li key={highlight} className="flex items-start gap-2 text-sm leading-relaxed text-ink">
                                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                                                    <span>{highlight}</span>
                                                </li>
                                            ))}
                                        </ul>
                                        <div className="flex flex-wrap gap-3 border-t border-rule pt-5">
                                            <button
                                                onClick={() => navigate("/packages")}
                                                className="min-h-11 cursor-pointer rounded-full border border-signal px-5 py-2.5 text-sm font-bold text-signal transition-colors hover:bg-signal/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                                            >
                                                View Itinerary
                                            </button>
                                            <button
                                                onClick={() => navigate("/booking", { state: { selectedPackage: pkg } })}
                                                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-signal px-5 py-2.5 text-sm font-bold text-accent-ink transition-colors hover:bg-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                                            >
                                                Book Now <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="mt-10 flex flex-col items-start justify-between gap-5 border-t border-signal/30 py-8 md:flex-row md:items-center">
                            <div>
                                <h3 className="font-primary-title text-2xl text-ink-2 md:text-3xl">Want a custom itinerary for your group?</h3>
                                <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink">
                                    Mix and match Forest Bathing, Hilot, and Organic dining to fit your group’s needs.
                                </p>
                            </div>
                            <button onClick={() => navigate("/create")} className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-signal px-6 py-3 text-sm font-bold text-accent-ink transition-colors hover:bg-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                                <Compass className="h-4 w-4" aria-hidden="true" /> Build Your Journey
                            </button>
                        </div>
                    </div>
                </section>

                <section className="bg-paper px-6 py-16 md:px-10 md:py-24">
                    <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-16">
                        <figure className="min-w-0">
                            <div className="overflow-hidden rounded-2xl">
                                <img src={tahakTeam} alt="The TahaK team at PUP" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                            </div>
                            <figcaption className="mt-3 text-sm text-ink">The TahaK team</figcaption>
                        </figure>
                        <div>
                            <h2 className="mb-5 font-primary-title text-3xl leading-tight text-ink-2 sm:text-4xl md:text-5xl">What is TahaK?</h2>
                            <p className="mb-8 max-w-2xl text-base leading-relaxed text-ink md:text-lg">
                                <strong className="text-ink-2">TahaK</strong>, or <em className="not-italic text-signal">Tahanan sa Kalikasan</em>, is Quezon’s first wellness tour operator, born on the sacred slopes of Mount Banahaw in Dolores.
                            </p>
                            <div className="divide-y divide-primary/20 border-y border-signal/20">
                                <div className="py-5">
                                    <h3 className="mb-1 font-bold text-ink-2">Ancestral Healing</h3>
                                    <p className="text-base leading-relaxed text-ink">Hilot massage, herbal Tuob baths, and forest bathing, guided by local elders rather than tourist scripts.</p>
                                </div>
                                <div className="py-5">
                                    <h3 className="mb-1 font-bold text-ink-2">Community First</h3>
                                    <p className="text-base leading-relaxed text-ink">Every peso stays in Dolores, employing local guides, women cooperatives, and mountain stewards.</p>
                                </div>
                                <div className="py-5">
                                    <h3 className="mb-1 font-bold text-ink-2">Forest Protection</h3>
                                    <p className="text-base leading-relaxed text-ink">Zero single-use plastic. Every booking supports Mt. Banahaw watershed restoration with LABB.</p>
                                </div>
                            </div>
                            <Link to="/our-story" className="mt-7 inline-flex min-h-11 items-center gap-2 font-bold text-signal underline decoration-rule underline-offset-4 transition-colors hover:text-ink-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus">
                                Read our full story <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="bg-surface px-6 py-16 md:px-10 md:py-24">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-10 max-w-3xl border-b border-rule pb-7">
                            <h2 className="font-primary-title text-3xl text-ink-2 sm:text-4xl md:text-5xl">Impact Beyond Travel</h2>
                            <p className="mt-4 text-base leading-relaxed text-ink md:text-lg">
                                When you heal in nature here, you protect the forest and uplift the community that welcomes you.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-3 md:gap-10">
                            {impactPillars.map((pillar) => (
                                <article key={pillar.title} className="min-w-0 border-t-2 border-signal pt-5">
                                    <div className="mb-5 overflow-hidden rounded-2xl">
                                        <img src={pillar.image} alt={pillar.alt || pillar.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                                    </div>
                                    <h3 className="mb-2 font-primary-title text-xl text-ink-2 md:text-2xl">{pillar.title}</h3>
                                    <p className="mb-3 text-sm font-semibold text-signal">{pillar.tagline}</p>
                                    <p className="mb-5 text-base leading-relaxed text-ink">{pillar.desc}</p>
                                    <ul className="space-y-2 border-t border-rule pt-4">
                                        {pillar.points.map((point) => (
                                            <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
                                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                                                <span>{point}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="bg-paper px-6 py-16 md:px-10 md:py-24">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-10 grid grid-cols-1 gap-5 border-b border-rule pb-7 md:grid-cols-2 md:items-end">
                            <h2 className="font-primary-title text-3xl text-ink-2 sm:text-4xl md:text-5xl">Our Community Allies</h2>
                            <p className="max-w-xl text-base leading-relaxed text-ink">
                                TahaK is a coalition of local farming families, women cooperatives, and environmental protectors.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-3">
                            {partners.map((partner) => (
                                <article key={partner.name} className="min-w-0">
                                    <div className="relative mb-5 overflow-hidden rounded-2xl">
                                        <img src={partner.image} alt={partner.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                                        <p className="absolute bottom-0 left-0 flex items-center gap-2 bg-ink-2 px-4 py-2 text-sm text-accent-ink">
                                            <MapPin className="h-4 w-4" aria-hidden="true" /> {partner.location}
                                        </p>
                                    </div>
                                    <h3 className="mb-2 font-primary-title text-xl text-ink-2">{partner.name}</h3>
                                    <p className="text-base leading-relaxed text-ink">{partner.description}</p>
                                </article>
                            ))}
                        </div>
                        <div className="mt-10 border-t border-rule pt-6">
                            <Link to="/partners" className="inline-flex min-h-11 items-center gap-2 font-bold text-signal underline decoration-rule underline-offset-4 transition-colors hover:text-ink-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus">
                                Meet all our community partners <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="bg-ink-2 px-6 py-16 text-accent-ink md:px-10 md:py-24">
                    <div className="mx-auto grid max-w-7xl grid-cols-1 items-end gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
                        <div>
                            <h2 className="mb-5 max-w-3xl font-primary-title text-3xl leading-tight text-accent-ink sm:text-4xl md:text-6xl">Ready to return home to yourself?</h2>
                            <p className="max-w-2xl text-base leading-relaxed text-accent-ink/85 md:text-lg">
                                Book a curated package or speak with our Dolores team to craft your bespoke wellness retreat.
                            </p>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
                            <button onClick={() => navigate("/packages")} className="min-h-12 cursor-pointer rounded-full bg-signal px-6 py-3 text-base font-bold text-accent-ink transition-colors hover:bg-ink-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ink">
                                Browse Packages
                            </button>
                            <button onClick={() => navigate("/booking")} className="min-h-12 cursor-pointer rounded-full border border-accent-ink/70 px-6 py-3 text-base font-bold text-accent-ink transition-colors hover:bg-surface/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ink">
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
