import { useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ContactForm from "../../components/ContactForm";
import useInView from "../../hooks/useInView";

// Assets
import rocks from "../../assets/rocks.webp";
import sta_lucia from "../../assets/sta_lucia.jpg";
import tahak_team from "../../assets/tahak_team.png";
import mt_cristobal from "../../assets/mt_cristobal.webp";
import rocks_shore from "../../assets/rocks.webp";
import tahakLogo from "../../assets/tahak_logo.png";


// Icons
import {
    Sparkles,
    Award,
    HeartHandshake,
    TreePine,
    Mountain,
    ShieldCheck,
    ArrowRight,
    Compass,
    Users,
    Leaf,
    CheckCircle2,
    ChevronDown,
    MapPin
} from "lucide-react";

export default function OurStory() {
    const navigate = useNavigate();

    // Section Animation Observers
    const storyOptions = useMemo(() => ({ threshold: 0.15 }), []);
    const [essenceRef, isEssenceInView] = useInView(storyOptions);

    // The 3 Etymological Pillars
    const namePillars = [
        {
            word: "Tahanan",
            meaning: "Home & Sanctuary",
            desc: "A warm, embracing refuge where you feel completely safe, cared for, and accepted. Here, nature becomes your home to rest and let down heavy burdens.",
            icon: <HeartHandshake className="w-6 h-6 text-primary" />,
            badge: "Warmth & Care"
        },
        {
            word: "Kalikasan",
            meaning: "The Living Environment",
            desc: "The ancient forests, mineral waterfalls, and sacred mountain air of Quezon that serve as the ultimate healer and restorative medicine for tired spirits.",
            icon: <TreePine className="w-6 h-6 text-primary" />,
            badge: "Natural Medicine"
        },
        {
            word: "Tahak",
            meaning: "The Sacred Journey",
            desc: "An intentional Filipino verb meaning to traverse a path with purpose. A journey away from city noise and toward deep self-discovery and reconnection.",
            icon: <Mountain className="w-6 h-6 text-primary" />,
            badge: "Path to Renewal"
        }
    ];

    // Core Values / Pillars of Stewardship
    const guidingValues = [
        {
            title: "Sacred Stewardship (Pangangalaga)",
            tagline: "Eco-Conservation with LABB",
            badge: "Kalikasan First",
            badgeColor: "bg-emerald-100 text-emerald-800",
            icon: <Leaf className="w-7 h-7 text-primary" />,
            desc: "We believe travel should restore rather than deplete. Together with LABB (Luntiang Alyansa para sa Bundok Banahaw), our eco-tours fund indigenous reforestation, leave-no-trace trail upkeep, and protect clean mountain springs.",
            highlights: [
                "Zero-single-use-plastic policy across all journeys",
                "Direct proceeds allocated to Mt. Banahaw biodiversity protection",
                "Trail maintenance adhering strictly to leave-no-trace ethics"
            ]
        },
        {
            title: "Cultural Wisdom (Katutubong Dunong)",
            tagline: "Ancestral Filipino Healing",
            badge: "Authentic Heritage",
            badgeColor: "bg-amber-100 text-amber-800",
            icon: <Sparkles className="w-7 h-7 text-amber-700" />,
            desc: "Quezon holds timeless wellness wisdom. We work closely with respected local Hilot masters and ethnobotanical elders to preserve ancestral massage, natural leaf infusions, and meditative rituals in their purest, most respectful forms.",
            highlights: [
                "Certified, native practitioners of traditional Hilot touch",
                "Organic mountain teas brewed from indigenous medicinal herbs",
                "Preservation of oral healing traditions and sacred mountain lore"
            ]
        },
        {
            title: "Shared Prosperity (Kapwa at Ginhawa)",
            tagline: "Community & Women Empowerment",
            badge: "Community Flourishing",
            badgeColor: "bg-sky-100 text-sky-800",
            icon: <Users className="w-7 h-7 text-sky-700" />,
            desc: "Tourism must directly uplift those whose land we visit. We partner proudly with KALIPI (Kalipunan ng Liping Pilipina) to provide sustainable culinary and handicraft livelihoods for women, and dignified income for native guides.",
            highlights: [
                "Direct employment for local women through KALIPI cooperative",
                "Above-standard compensation for mountain guides and retreat staff",
                "Support for local organic farming at Peace in Nature Farm Resort"
            ]
        }
    ];

    return (
        <div className="bg-background min-h-screen text-primary-text-color selection:bg-primary/20 selection:text-primary">
            <Header />

            {/* 1. HERO SECTION */}
            {/* Hallmark · reworded the headline and ethos quote for the seven-word headline and one-line hero; the Quote ornament leaves with the quote treatment. */}
            <section className="relative min-h-svh flex items-end overflow-x-clip bg-accent">
                <img
                    src={rocks}
                    alt="Mount Banahaw sacred rock landscape"
                    width="2560"
                    height="1707"
                    fetchPriority="high"
                    className="absolute inset-0 z-0 h-full w-full object-cover object-[62%_50%]"
                />
                <div className="absolute inset-0 z-10 bg-gradient-to-r from-accent/95 via-accent/75 to-accent/15" />
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-accent/55 via-transparent to-accent/20" />

                <div className="relative z-20 mx-auto flex w-full max-w-[1440px] items-end px-6 pb-20 pt-32 text-accent-ink sm:px-10 md:px-14 md:pb-28 md:pt-40">
                    <div className="min-w-0 md:w-8/12 lg:w-7/12">
                        <div aria-hidden="true" className="mb-7 h-px w-16 bg-accent-ink/70" />
                        <h1 className="mb-6 min-w-0 max-w-[12ch] break-words font-primary-title text-5xl font-normal leading-[1.08] sm:text-6xl md:text-7xl lg:text-8xl">
                            Home in Nature
                        </h1>
                        <p className="max-w-2xl text-lg leading-relaxed text-accent-ink/90 md:text-xl">
                            Slow down, breathe, reconnect with yourself, culture, and community in Quezon.
                        </p>
                    </div>
                </div>
            </section>

            {/* Trust Signals */}
            <div className="grid grid-cols-2 sm:grid-cols-3 w-full font-primary-text">

                <div className="relative overflow-hidden h-48 md:h-64 group">
                    <img src={tahak_team} alt="tahak team" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"/>
                    <div className="absolute inset-0 bg-black/45" />
                    <span className="absolute inset-0 flex items-center justify-center text-white md:text-2xl font-semibold text-center px-4 leading-snug drop-shadow-lg ">1st Wellness Operator in Quezon</span>
                </div>
                <div className="relative overflow-hidden h-48 md:h-64 group">
                    <img src={mt_cristobal} alt="Mt. Cristobal" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"/>
                    <div className="absolute inset-0 bg-black/45" />
                    <span className="absolute inset-0 flex items-center justify-center text-white md:text-2xl font-semibold text-center px-4 leading-snug drop-shadow-lg">Regenerative Community Tourism</span>
                </div>
                <div className="relative overflow-hidden h-48 md:h-64 group col-span-2 sm:col-span-1">
                    <img src={rocks_shore} alt="Rocks Shore" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"/>
                    <div className="absolute inset-0 bg-black/45" />
                    <span className="absolute inset-0 flex items-center justify-center text-white md:text-2xl font-semibold text-center px-4 leading-snug drop-shadow-lg">Dolores, Quezon Foothills</span>
                </div>
            </div>

            {/* 2. THE ESSENCE & ORIGIN STORY (WITH VIDEO & ETYMOLOGY) */}
            <section
                ref={essenceRef}
                className="py-20 md:py-32 px-6 md:px-12 max-w-7xl mx-auto"
            >
                {/* Hallmark · reworked the name meanings as an open glossary; the founding vision copy is condensed around its existing claims, while the video column stays intact. */}
                <div className="grid grid-cols-1 items-end gap-6 border-b border-border pb-10 md:grid-cols-12 md:gap-10 md:pb-12">
                    <h2 className="min-w-0 font-primary-title text-4xl leading-tight text-accent md:col-span-5 md:text-5xl break-words">
                        What is TahaK?
                    </h2>
                    <p className="min-w-0 text-base leading-relaxed text-primary-text-color/75 md:col-span-6 md:col-start-7 md:text-lg">
                        A mindful fusion of three profound Filipino concepts that define our purpose and promise to every traveler.
                    </p>
                </div>

                <div className="mb-20 border-b border-border">
                    {namePillars.map((pillar) => (
                        <div key={pillar.word} className="grid grid-cols-1 gap-4 border-t border-border py-7 md:grid-cols-12 md:items-center md:gap-8 md:py-9">
                            <div className="flex min-w-0 items-start gap-4 md:col-span-4">
                                <span className="mt-1 shrink-0 text-primary/80">{pillar.icon}</span>
                                <div className="min-w-0">
                                    <h3 className="break-words font-primary-title text-3xl leading-tight text-accent md:text-4xl">{pillar.word}</h3>
                                    <p className="mt-2 text-base text-primary/80">{pillar.meaning}</p>
                                </div>
                            </div>
                            <p className="min-w-0 text-base leading-relaxed text-primary-text-color/80 md:col-span-6">
                                {pillar.desc}
                            </p>
                            <p className="min-w-0 text-sm font-medium text-primary-text-color/65 md:col-span-2 md:text-right">
                                {pillar.badge}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Video & Narrative Split */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center pt-8 border-t border-border">
                    {/* Left: Video Showcase with Floating Badge */}
                    <div
                        className={`lg:col-span-6 relative transition-all duration-700 ${
                            isEssenceInView ? "animate__animated animate__fadeInLeft" : "opacity-0"
                        }`}
                    >
                        <div className="rounded-3xl overflow-hidden shadow-2xl aspect-video border-4 border-white bg-black">
                            <iframe
                                className="w-full h-full"
                                src="https://www.youtube.com/embed/YAOhrdjmQ74"
                                title="TahaK Wellness Journey Documentary"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                            />
                        </div>

                        {/* Floating Highlight Card */}
                        <div className="absolute -bottom-6 -right-4 sm:-right-8 bg-surface p-5 rounded-3xl shadow-2xl border border-border max-w-xs hidden sm:block animate__animated animate__fadeInUp">
                            <div className="flex items-center gap-3 mb-1.5">
                                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                                    #1
                                </div>
                                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                                    Official Pioneer
                                </span>
                            </div>
                            <p className="text-xs text-primary-text-color/80 leading-relaxed">
                                Recognized as Quezon’s first accredited wellness tour operator.
                            </p>
                        </div>
                    </div>

                    {/* Right: Founding vision narrative */}
                    <div className="flex min-w-0 flex-col justify-center lg:col-span-6">
                        <h2 className="mb-6 font-primary-title text-3xl leading-tight text-accent sm:text-4xl md:text-5xl">
                            Our Founding Vision
                        </h2>

                        <div className="space-y-5 font-primary-text text-base leading-relaxed text-primary-text-color/80">
                            <p className="border-l-2 border-primary/50 pl-5 text-lg leading-relaxed text-primary-text-color/90">
                                <strong className="font-semibold text-accent">Born from the need to breathe and reconnect, TahaK (Tahanan sa Kalikasan)</strong> responds to how modern living keeps our nervous systems on alert and pulls us from our natural rhythm.
                            </p>
                            <p>
                                We imagined a sanctuary where nature feels like a healing home. Ancestral Filipino touch therapies, forest bathing, and sacred mountain walks offer a path back to balance.
                            </p>
                            <p>
                                As Quezon Province’s first wellness-focused tour operator, we carry responsibility to our guests, partners, and the delicate mountain ecology that shelters us.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. THE FOOTHILLS OF BANAHAW: PLACE AND PROOF */}
            <section
                className="bg-white py-20 md:py-32 px-6 md:px-12 border-y border-border"
            >
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                        {/* Text and Stats */}
                        <div
                            className="lg:col-span-7 min-w-0"
                        >
                            <h2 className="text-3xl sm:text-4xl md:text-5xl font-primary-title text-accent leading-tight mb-6 break-words">
                                The Foothills of Banahaw
                                <span className="block text-primary font-normal">Dolores, Quezon</span>
                            </h2>
                            <p className="text-base md:text-lg text-primary-text-color/80 mb-10 leading-relaxed max-w-3xl">
                                Our home rests at the serene foothills of Mount Banahaw—a mountain revered for generations as a mystical spiritual sanctuary. Here, subterranean spring waters flow pure, volcanic mineral rocks radiate calm, and thick tree canopies generate rich phytoncides that naturally lower cortisol levels.
                            </p>

                            <dl className="grid grid-cols-2 gap-x-6 md:gap-x-10 border-t border-border">
                                <div className="py-6 md:py-8 border-b border-border">
                                    <dt className="text-sm md:text-base text-primary-text-color/75 leading-snug max-w-[22ch]">Registered Wellness Operator in Quezon</dt>
                                    <dd className="mt-3 text-5xl md:text-6xl tabular-nums font-primary-title text-primary">1st</dd>
                                </div>
                                <div className="py-6 md:py-8 border-b border-border">
                                    <dt className="text-sm md:text-base text-primary-text-color/75 leading-snug max-w-[22ch]">Regenerative &amp; Eco-Conscious</dt>
                                    <dd className="mt-3 text-5xl md:text-6xl tabular-nums font-primary-title text-accent">100%</dd>
                                </div>
                                <div className="py-6 md:py-8">
                                    <dt className="text-sm md:text-base text-primary-text-color/75 leading-snug max-w-[22ch]">Pilot Sanctuaries (Peace in Nature &amp; Banahaw Circle)</dt>
                                    <dd className="mt-3 text-5xl md:text-6xl tabular-nums font-primary-title text-primary">2</dd>
                                </div>
                                <div className="py-6 md:py-8">
                                    <dt className="text-sm md:text-base text-primary-text-color/75 leading-snug max-w-[22ch]">Pillar NGO &amp; Cooperative Allies (LABB &amp; KALIPI)</dt>
                                    <dd className="mt-3 text-5xl md:text-6xl tabular-nums font-primary-title text-accent">2</dd>
                                </div>
                            </dl>
                        </div>

                        {/* Image Showcase */}
                        <div
                            className="lg:col-span-5 min-w-0 lg:pt-12"
                        >
                            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/5] group">
                                <img
                                    src={sta_lucia}
                                    alt="Sta Lucia natural scenery in Quezon"
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                                <div className="absolute bottom-6 left-6 right-6 text-white">
                                    <span className="inline-block bg-primary text-xs uppercase tracking-wider font-bold px-3 py-1 rounded-full mb-2">
                                        Protected Eco-Sanctuary
                                    </span>
                                    <h3 className="text-xl md:text-2xl font-primary-title">
                                        Dolores, Quezon Natural Groves
                                    </h3>
                                    <p className="text-xs md:text-sm text-white/80 mt-1">
                                        Where pristine mountain water and living earth meet.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. ROOTS OF TAHAK */}
            <section
                className="py-20 md:py-32 px-6 md:px-12 max-w-7xl mx-auto"
            >
                <div className="max-w-7xl mx-auto">
                    <header className="max-w-3xl mb-10 md:mb-14">
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-primary-title text-accent leading-tight mb-4 break-words">
                            Roots of TahaK
                        </h2>
                        <p className="text-base text-primary-text-color/75 leading-relaxed">
                            Every package, trail walk, and healing session is guided by a commitment to the land, traditional heritage, and human flourishing.
                        </p>
                    </header>

                    <div className="min-w-0">
                            <div className="flex flex-col items-center">
                                <img src={tahakLogo} alt="TahaK" width="240" height="240" className="w-28 h-28 md:w-36 md:h-36 object-contain" />
                                <span className="mt-2 text-sm text-primary-text-color/65">TahaK</span>
                            </div>

                            <svg className="hidden md:block w-full h-24 lg:h-32 text-primary" viewBox="0 0 900 150" preserveAspectRatio="none" role="img" aria-label="Three roots connect TahaK to its values of conservation, cultural wisdom, and shared prosperity">
                                <path d="M450 0 C450 45 150 42 150 145 M450 0 C450 55 450 80 450 145 M450 0 C450 45 750 42 750 145" fill="none" stroke="currentColor" strokeWidth="2" />
                                <path d="M150 82 C125 100 125 120 105 145 M150 92 C175 112 170 125 190 145 M450 85 C420 105 430 125 405 145 M450 88 C480 108 470 128 495 145 M750 82 C725 102 730 125 705 145 M750 92 C780 108 775 128 800 145" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
                                <circle cx="150" cy="145" r="5" fill="currentColor" />
                                <circle cx="450" cy="145" r="5" fill="currentColor" />
                                <circle cx="750" cy="145" r="5" fill="currentColor" />
                            </svg>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-6">
                                {guidingValues.map((pillar) => (
                                    <details key={pillar.title} className="group min-w-0 border-t border-border pt-2">
                                        <summary className="list-none cursor-pointer rounded-xl py-4 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-4 active:text-primary [&::-webkit-details-marker]:hidden">
                                            <div className="flex items-start gap-3">
                                                <span className="shrink-0 text-primary/70">{pillar.icon}</span>
                                                <div className="min-w-0 flex-1">
                                                    <h3 className="font-primary-title text-lg leading-snug text-accent/90 break-words">{pillar.title}</h3>
                                                    <p className="mt-2 text-sm font-medium text-primary/80">{pillar.tagline}</p>
                                                </div>
                                                <ChevronDown aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-primary/70 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                                            </div>
                                            <p className="mt-4 text-base leading-relaxed text-primary-text-color/70">{pillar.desc}</p>
                                            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                                                <span className="text-sm text-primary-text-color/60">{pillar.badge}</span>
                                                <span className="text-sm font-medium text-primary group-open:hidden">View commitments</span>
                                                <span className="hidden text-sm font-medium text-primary group-open:inline">Hide commitments</span>
                                            </div>
                                        </summary>
                                        <ul className="space-y-3 border-t border-border/70 py-4 pl-1">
                                            {pillar.highlights.map((item) => (
                                                <li key={item} className="flex items-start gap-3 text-base leading-relaxed text-primary-text-color/80">
                                                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary/70" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </details>
                                ))}
                            </div>
                    </div>
                </div>
            </section>

            {/* 5. PARTNERS AND SANCTUARIES */}
            <section className="border-y border-border bg-surface px-6 py-16 md:px-10 md:py-20">
                <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-6 md:gap-8 lg:grid-cols-12">
                    <h2 className="min-w-0 font-primary-title text-3xl leading-tight text-accent md:text-4xl lg:col-span-5 break-words">
                        Our Operations Sites &amp; Community Allies
                    </h2>
                    <p className="min-w-0 text-base leading-relaxed text-primary-text-color/75 lg:col-span-5">
                        Learn more about how we work alongside Banahaw Circle Nature Retreat, Peace in Nature Farm Resort, LABB, and KALIPI to sustain our mission.
                    </p>
                    <Link
                        to="/partners"
                        className="inline-flex min-h-12 items-center gap-3 font-semibold text-primary underline underline-offset-4 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-4 lg:col-span-2"
                    >
                        <span>Explore Our Partners</span>
                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                    </Link>
                </div>
            </section>

            {/* 6. TAHAK EXPERIENCE */}
            <section className="bg-accent px-6 py-16 text-accent-ink md:px-10 md:py-24">
                <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12 lg:gap-y-14">
                    <div className="min-w-0 lg:col-span-7">
                        <h2 className="mb-5 max-w-[13ch] break-words font-primary-title text-4xl leading-tight md:text-5xl lg:text-6xl">
                            Be Part of the TahaK Healing Story
                        </h2>
                        <p className="max-w-2xl text-base leading-relaxed text-accent-ink/80 md:text-lg">
                            Live the experience. Walk Banahaw’s lush forests, receive traditional Hilot care, and restore your spirit.
                        </p>
                    </div>

                    <div className="flex min-w-0 flex-col items-start gap-4 sm:flex-row lg:col-span-5 lg:flex-col lg:justify-center">
                        <button
                            type="button"
                            onClick={() => navigate("/packages")}
                            className="inline-flex min-h-12 w-full items-center justify-between gap-4 rounded-full bg-primary px-6 py-3 font-semibold text-accent-ink transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-accent-ink focus-visible:outline-offset-4 sm:w-auto lg:w-full"
                        >
                            <span>Explore Curated Packages</span>
                            <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0" />
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/create")}
                            className="inline-flex min-h-12 w-full items-center justify-between gap-4 rounded-full border border-accent-ink/35 px-6 py-3 font-semibold text-accent-ink transition-colors hover:bg-accent-ink/10 focus-visible:outline-2 focus-visible:outline-accent-ink focus-visible:outline-offset-4 sm:w-auto lg:w-full"
                        >
                            <span>Build Custom Itinerary</span>
                            <Compass aria-hidden="true" className="h-5 w-5 shrink-0" />
                        </button>
                    </div>

                    <ul className="grid grid-cols-1 gap-5 border-t border-accent-ink/20 pt-6 text-sm text-accent-ink/75 sm:grid-cols-3 lg:col-span-12">
                        <li className="flex items-start gap-3">
                            <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink/70" />
                            <span>Pioneering Certified Operator</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink/70" />
                            <span>100% Nature-Immersed</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink/70" />
                            <span>Regenerative Community Impact</span>
                        </li>
                    </ul>
                </div>
            </section>

            {/* 7. MEET OUR TEAM */}
            <section className="border-b border-border bg-background px-6 py-7 md:px-10">
                <div className="mx-auto flex max-w-[1440px] justify-end">
                    <Link
                        to="/our-team"
                        className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-primary/20 bg-primary/5 px-5 text-base font-medium text-primary transition-colors hover:border-primary/40 hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-4"
                    >
                        <Users aria-hidden="true" className="h-4 w-4 shrink-0" />
                        <span className="underline underline-offset-4 decoration-dotted">More info about our team</span>
                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                    </Link>
                </div>
            </section>

            {/* 8. CONTACT & INQUIRY FORM */}
            <ContactForm />

            {/* 8. FOOTER */}
            <Footer />
        </div>
    );
}
