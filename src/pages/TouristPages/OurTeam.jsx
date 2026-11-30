import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

// assets
import sdg_three from "../../assets/SDG/sdg3.webp";
import sdg_eight from "../../assets/SDG/sdg8.webp";
import sdg_eleven from "../../assets/SDG/sdg11.webp";
import tahak_team from "../../assets/tahak_team.png";
import tahak_logo from "../../assets/tahak_logo.png";
import davidPhoto from "../../assets/members_pics/David.jpg";
import jovitPhoto from "../../assets/members_pics/Jovit.jpg";
import jiezelPhoto from "../../assets/members_pics/Jiezel.jpg";
import markPhoto from "../../assets/members_pics/Mark.jpg";
import jeanwiePhoto from "../../assets/members_pics/Jeanwie.jpg";
import buhawiePhoto from "../../assets/members_pics/Buwie.JPG";
import elizaPhoto from "../../assets/members_pics/Eliza.jpg";

// Icons
import {
    Star,
    ArrowRight,
    X,
} from "lucide-react";

// ─── Team Data ────────────────────────────────────────────────────────────────

const mentor = {
    name: "Prof. David John D. Apigo",
    field: "Mentor",
    role: "team mentor",
    photo: davidPhoto,
    badge: "Faculty Mentor & Guide",
    greeting: "A pleasure to meet you!",
    story:
        "Professor Apigo serves as the team's guiding light, offering mentorship and direction as the members continue developing and refining the TahaK concept. Under his guidance, the team bridges academic disciplines into a cohesive, mission-driven social enterprise.",
    contributions: ["Mentorship and guidance as the team develops the TahaK concept"],
    isMentor: true,
};

const teamMembers = [
    mentor,
    {
        name: "Jovit C. Camata",
        field: "Tourism Management",
        role: "Tourism Management team member",
        greeting: "Pleasure to meet you!",
        photo: jovitPhoto,
        badge: "Tourism & Experience Design",
        story:
            "Jovit anchors TahaK's experience design with a deep understanding of how travelers connect with a destination. His tourism lens ensures every itinerary is both culturally grounded and visitor-ready—balancing authentic local heritage with the expectations of curious, conscious travelers.",
        contributions: [
            "Designing wellness, cultural, and nature-based tour experiences",
            "Shaping the overall visitor journey and customer touchpoints",
            "Exploring destination development for Dolores, Quezon",
        ],
    },
    {
        name: "Jiezel P. Costuna",
        field: "Tourism Management",
        role: "Tourism Management team member",
        greeting: "Glad you're here!",
        photo: jiezelPhoto,
        badge: "Destination & Visitor Strategy",
        story:
            "Jiezel brings thoughtful perspective on how communities and travelers intersect. She helps TahaK craft experiences that are responsible and enriching—ensuring that every booking is a step toward genuine cultural exchange, not just sightseeing.",
        contributions: [
            "Connecting tourism activities with local practitioners and artisans",
            "Considering visitor expectations and responsible presentation",
            "Supporting destination promotion strategies for Quezon Province",
        ],
    },
    {
        name: "Mark Alfred M. Ella",
        field: "Tourism Management",
        role: "Tourism Management team member",
        greeting: "Welcome to our story!",
        photo: markPhoto,
        badge: "Community & Culture Liaison",
        story:
            "Mark Alfred's expertise in tourism is the bridge between TahaK's vision and the local communities it serves. He ensures that the experiences we create are not only engaging for visitors but also empowering for the Hilot masters, KALIPI women, and farmers who make those experiences possible.",
        contributions: [
            "Linking tourism packages with real community livelihoods",
            "Ensuring cultural integrity in all experience offerings",
            "Helping organize and structure the full wellness program lineup",
        ],
    },
    {
        name: "Jeanwie Mae Buhalog",
        field: "Tourism Management",
        role: "Tourism Management team member",
        greeting: "Nice to meet you!",
        photo: jeanwiePhoto,
        badge: "Visitor Experience & Destination Development",
        story:
            "Jeanwie Mae Buhalog brings a Tourism Management perspective to the way TahaK's experiences are shaped and shared. Her field connects visitor needs with destination development, helping the team consider how wellness, culture, and nature-based activities can be presented clearly and responsibly.",
        contributions: [
            "Considering visitor expectations and the overall customer journey",
            "Supporting the design and organization of wellness, cultural, and nature-based experiences",
            "Connecting tourism activities with local partners and community capabilities",
        ],
    },
    {
        name: "Buhawie F. Santos",
        field: "Information Technology",
        role: "Information Technology team member",
        greeting: "Thanks for stopping by!",
        photo: buhawiePhoto,
        badge: "Platform & Digital Systems",
        story:
            "Buhawie translates TahaK's mission into a digital reality. He built the booking platform you're navigating right now—designing every interface with usability and accessibility in mind, so that discovering Filipino wellness is as seamless as the experiences themselves.",
        contributions: [
            "Planning and developing the TAHAK digital booking platform",
            "Organizing package information, experiences, and community partner listings",
            "Considering usability and accessibility for prospective travelers",
            "Exploring scalable systems for booking management as TahaK grows",
        ],
    },
    {
        name: "Eliza Rose R. Margallo",
        field: "Biology",
        role: "Biology team member",
        greeting: "Happy to meet you!",
        photo: elizaPhoto,
        badge: "Ecology & Conservation",
        story:
            "Eliza Rose is TahaK's ecological conscience. Her biology background ensures that our nature-based tourism never comes at the cost of the environment that makes it possible. She champions conservation awareness and responsible interaction with Mt. Banahaw's rich biodiversity.",
        contributions: [
            "Promoting awareness of local ecosystems and natural heritage",
            "Ensuring environmental responsibility in all nature-based experiences",
            "Connecting TahaK's environmental goals with LABB's conservation mission",
        ],
    },
];

const memberPositions = [
    { top: "9%", left: "50%" },
    { top: "16%", left: "82%" },
    { top: "50%", left: "92%" },
    { top: "84%", left: "82%" },
    { top: "91%", left: "50%" },
    { top: "84%", left: "18%" },
    { top: "50%", left: "8%" },
];

const memberMotion = [
    { x: 32, y: 25, xSpeed: 0.091, ySpeed: 0.078, phase: 0.4 },
    { x: 26, y: 33, xSpeed: 0.107, ySpeed: 0.086, phase: 1.7 },
    { x: 36, y: 24, xSpeed: 0.083, ySpeed: 0.099, phase: 2.9 },
    { x: 29, y: 36, xSpeed: 0.116, ySpeed: 0.073, phase: 4.2 },
    { x: 35, y: 27, xSpeed: 0.096, ySpeed: 0.091, phase: 5.3 },
    { x: 27, y: 32, xSpeed: 0.078, ySpeed: 0.111, phase: 6.4 },
    { x: 34, y: 29, xSpeed: 0.102, ySpeed: 0.082, phase: 7.6 },
];

function TeamNetwork() {
    const [activeMemberName, setActiveMemberName] = useState(null);
    const [hoveredMemberName, setHoveredMemberName] = useState(null);
    const [linesReady, setLinesReady] = useState(false);
    const networkRef = useRef(null);
    const logoRef = useRef(null);
    const nodeRefs = useRef([]);
    const lineRefs = useRef([]);
    const activeMember = teamMembers.find(({ name }) => name === activeMemberName);

    useEffect(() => {
        const network = networkRef.current;
        if (!network) return undefined;

        let frameId;
        let hasDrawnLines = false;
        const shouldAnimate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const startedAt = performance.now();
        const desktopBreakpoint = window.matchMedia("(min-width: 64rem)");
        const animateNodes = (now) => {
            const seconds = (now - startedAt) / 1000;
            const width = network.clientWidth || 1;
            const motionScale = Math.max(0.5, Math.min(1, width / 760));

            if (shouldAnimate) {
                teamMembers.forEach((member, index) => {
                    const motion = memberMotion[index];
                    const driftX = motionScale * motion.x * (0.72 * Math.sin(seconds * motion.xSpeed + motion.phase) + 0.28 * Math.sin(seconds * 0.043 + motion.phase * 1.37));
                    const driftY = motionScale * motion.y * (0.72 * Math.sin(seconds * motion.ySpeed + motion.phase * 1.61) + 0.28 * Math.cos(seconds * 0.037 + motion.phase * 0.83));
                    const node = nodeRefs.current[index];

                    if (node) {
                        node.style.transform = `translate3d(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px, 0)`;
                    }
                });
            }

            const stageRect = network.getBoundingClientRect();
            const pointFor = (element) => {
                const rect = element.getBoundingClientRect();
                return {
                    x: (rect.left + rect.width / 2 - stageRect.left) / (stageRect.width || 1) * 100,
                    y: (rect.top + rect.height / 2 - stageRect.top) / (stageRect.height || 1) * 100,
                };
            };
            const logoPoint = pointFor(logoRef.current);
            const nodePoints = nodeRefs.current.map(pointFor);

            teamMembers.forEach((member, index) => {
                const line = lineRefs.current[index];
                if (!line) return;

                const start = desktopBreakpoint.matches || index === 0 ? logoPoint : nodePoints[index - 1];
                const end = nodePoints[index];
                line.setAttribute("x1", start.x.toFixed(3));
                line.setAttribute("y1", start.y.toFixed(3));
                line.setAttribute("x2", end.x.toFixed(3));
                line.setAttribute("y2", end.y.toFixed(3));
            });

            if (!hasDrawnLines) {
                hasDrawnLines = true;
                setLinesReady(true);
            }

            if (shouldAnimate) frameId = window.requestAnimationFrame(animateNodes);
        };

        frameId = window.requestAnimationFrame(animateNodes);
        return () => window.cancelAnimationFrame(frameId);
    }, []);

    return (
        <div className={`grid items-center gap-8 ${activeMember ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]" : "grid-cols-1"}`}>
            <div
                role="group"
                ref={networkRef}
                aria-label="TahaK team network"
                className={`relative mx-auto w-full max-w-[1080px] transition-transform duration-500 ease-out motion-reduce:transition-none lg:aspect-[1.45/1] ${activeMember ? "xl:aspect-[1.05/1] xl:scale-[0.88]" : ""}`}
            >
                <svg aria-hidden="true" className={`pointer-events-none absolute inset-0 z-0 h-full w-full text-accent/55 transition-opacity duration-100 motion-reduce:transition-none ${linesReady ? "opacity-100" : "opacity-0"}`} viewBox="0 0 100 100" preserveAspectRatio="none">
                    {teamMembers.map((member, index) => (
                        <line
                            key={member.name}
                            ref={(line) => { lineRefs.current[index] = line; }}
                            x1="50"
                            y1="50"
                            x2={parseFloat(memberPositions[index].left)}
                            y2={parseFloat(memberPositions[index].top)}
                            stroke="currentColor"
                            strokeWidth={hoveredMemberName === member.name ? "0.3" : "0.2"}
                            className={`transition-[stroke,stroke-width] duration-150 ${hoveredMemberName === member.name ? "text-primary" : ""}`}
                        />
                    ))}
                </svg>

                <div ref={logoRef} className="relative z-10 mx-auto mb-2 flex h-32 w-32 items-center justify-center rounded-full border border-border bg-white p-4 shadow-lg lg:absolute lg:left-1/2 lg:top-1/2 lg:mb-0 lg:-translate-x-1/2 lg:-translate-y-1/2 md:h-52 md:w-52 md:p-6">
                    <img src={tahak_logo} alt="TahaK" className="h-full w-full object-contain" />
                </div>

                {teamMembers.map((member, index) => {
                    const isActive = activeMemberName === member.name;
                    const bubblePlacement = index === 0
                        ? "lg:left-1/2 lg:top-full lg:bottom-auto lg:-translate-x-1/2 lg:translate-y-0 lg:pb-0 lg:pt-2"
                        : index === 4
                            ? "lg:left-1/2 lg:bottom-full lg:top-auto lg:-translate-x-1/2 lg:translate-y-0 lg:pb-2 lg:pt-0"
                            : index < 4
                                ? "lg:bottom-auto lg:left-auto lg:right-full lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2 lg:pb-0 lg:pr-3 lg:pt-0"
                                : "lg:bottom-auto lg:left-full lg:right-auto lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2 lg:pb-0 lg:pl-3 lg:pt-0";

                    return (
                        <div
                            key={member.name}
                            ref={(node) => { nodeRefs.current[index] = node; }}
                            style={{
                                "--node-top-desktop": memberPositions[index].top,
                                "--node-left-desktop": memberPositions[index].left,
                                transform: "translate3d(0, 0, 0)",
                            }}
                            className="relative z-20 flex justify-center py-5 hover:z-[100] focus-within:z-[100] lg:absolute lg:left-[var(--node-left-desktop)] lg:top-[var(--node-top-desktop)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:py-0"
                        >
                            <button
                                type="button"
                                aria-label={`Show ${member.name}'s profile, ${member.field}`}
                                aria-controls={activeMember ? "team-member-details" : undefined}
                                aria-expanded={isActive}
                                aria-pressed={isActive}
                                onMouseEnter={() => setHoveredMemberName(member.name)}
                                onMouseLeave={() => setHoveredMemberName(null)}
                                onFocus={() => setHoveredMemberName(member.name)}
                                onBlur={() => setHoveredMemberName(null)}
                                onClick={() => setActiveMemberName(isActive ? null : member.name)}
                                className={`group relative h-16 w-16 border-2 ${member.isMentor ? "border-primary/60" : "border-white"} bg-white p-0.5 shadow-md transition-[border-radius,transform,box-shadow] duration-500 ease-out motion-reduce:transition-none sm:h-24 sm:w-24 ${isActive ? "z-30 scale-110 rounded-2xl shadow-xl" : "rounded-full"} motion-safe:hover:scale-110 motion-safe:hover:shadow-xl focus-visible:z-30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-safe:active:scale-95`}
                            >
                                <img src={member.photo} alt="" className="h-full w-full rounded-[inherit] object-cover" loading="lazy" />
                                <span aria-hidden="true" className={`pointer-events-none absolute z-[110] left-1/2 bottom-full w-64 max-w-[calc(100vw-2rem)] -translate-x-1/2 pb-2 scale-95 opacity-0 transition-[opacity,scale] duration-200 ease-in-out group-hover:pointer-events-auto group-hover:scale-100 group-hover:opacity-100 group-focus-visible:pointer-events-auto group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-reduce:transition-none ${bubblePlacement}`}>
                                    <span className="block rounded-2xl border border-border bg-white p-4 text-left shadow-xl">
                                        <span className="block font-primary-title text-sm leading-snug text-accent">Hi, I am {member.name}</span>
                                        <span className="mt-1 block text-sm leading-snug text-primary-text-color">I am the {member.role} of TahaK.</span>
                                        <span className="mt-2 block text-sm text-primary">{member.greeting}</span>
                                    </span>
                                </span>
                            </button>
                        </div>
                    );
                })}
            </div>

            {activeMember && (
                <section
                    id="team-member-details"
                    aria-labelledby="active-member-name"
                    className="animate__animated animate__fadeIn motion-reduce:animate-none"
                >
                    <div className="grid overflow-hidden rounded-3xl border border-border bg-white shadow-sm sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
                        <img src={activeMember.photo} alt={activeMember.name} className="h-64 w-full object-cover sm:h-full sm:min-h-[28rem]" />
                        <div
                            role="region"
                            aria-label={`${activeMember.name} information`}
                            tabIndex={0}
                            className="relative max-h-[30rem] overflow-y-auto overscroll-contain p-6 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary sm:p-8"
                        >
                            <button
                                type="button"
                                onClick={() => setActiveMemberName(null)}
                                aria-label={`Close ${activeMember.name}'s profile`}
                                className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full text-accent transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
                            >
                                <X aria-hidden="true" className="h-5 w-5" />
                            </button>
                            <div className="pr-12">
                                <h3 id="active-member-name" aria-live="polite" className="break-words font-primary-title text-2xl leading-tight text-accent sm:text-3xl">{activeMember.name}</h3>
                                <p className="mt-3 text-sm text-primary">{activeMember.field}</p>
                                <p className="mt-1 text-sm text-primary-text-color/65">{activeMember.badge}</p>
                            </div>
                            <p className="mt-8 text-base leading-relaxed text-primary-text-color/80">{activeMember.story}</p>
                            <ul className="mt-7 space-y-4 border-t border-border pt-6">
                                {activeMember.contributions.map((item) => (
                                    <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-primary-text-color/85">
                                        <Star aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-primary" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}

const sdgs = [
    { code: "SDG 3", label: "Good Health & Well-being", color: "bg-green-100 text-green-800", image: sdg_three },
    { code: "SDG 8", label: "Decent Work & Economic Growth", color: "bg-yellow-100 text-yellow-800", image: sdg_eight },
    { code: "SDG 11", label: "Sustainable Cities & Communities", color: "bg-blue-100 text-blue-800", image: sdg_eleven},
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function OurTeam() {
    return (
        <div className="bg-background min-h-screen text-primary-text-color selection:bg-primary/20 selection:text-primary">
            <Header />

            {/* 1. HERO / TEAM IMAGE */}
            <section className="relative min-h-[60vh] md:min-h-[70vh] flex items-end justify-center overflow-hidden bg-accent">
                {/* Team Photo Background */}
                <img
                    src={tahak_team}
                    alt="TahaK Founding Team"
                    className="absolute inset-0 w-full h-full object-cover object-center z-0 scale-105 transition-transform duration-1000 ease-out"
                />

                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-accent/95 via-accent/60 to-black/40 z-10" />

                {/* Hero Text */}
                <div className="relative z-20 text-center text-white px-6 md:px-12 max-w-4xl mx-auto pb-16 md:pb-20 flex flex-col items-center">

                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-primary-title font-normal leading-tight mb-6 drop-shadow-2xl animate__animated animate__fadeIn">
                        The Minds Behind{" "}
                        <span className="italic font-light text-emerald-200">TahaK</span>
                    </h1>

                    <p className="text-base md:text-lg text-white/80 max-w-2xl leading-relaxed animate__animated animate__fadeInUp font-primary-text">
                        Six students. Three disciplines. One shared mission — to build a wellness tourism platform
                        that celebrates Filipino heritage and empowers local communities.
                    </p>
                </div>
            </section>

            {/* 2. ORIGIN & MISSION */}
            <section className="px-6 py-20 md:px-12 md:py-28">
                <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-12 md:gap-10">
                    <div className="md:col-span-5">
                        <p className="mb-5 text-sm text-primary">How it started</p>
                        <h2 className="max-w-xl break-words font-primary-title text-4xl leading-tight text-accent sm:text-5xl md:text-6xl">
                            Born from a gap worth filling
                        </h2>
                    </div>
                    <div className="md:col-span-7 md:pt-2">
                        <p className="max-w-3xl text-lg leading-relaxed text-primary-text-color/80">
                            When people think of wellness tourism in Thailand, they think of Thai massage. In Japan, onsen and forest bathing. But in the Philippines, it is often beaches. TahaK began with a question: how can Filipino wellness, culture, and nature become part of the story?
                        </p>
                        <div className="mt-12 grid gap-8 border-t border-border pt-8 sm:grid-cols-2">
                            <div>
                                <h3 className="mb-3 font-primary-title text-2xl text-accent">The gap</h3>
                                <p className="text-base leading-relaxed text-primary-text-color/75">
                                    The Philippines has rich healing traditions, cultural heritage, and natural environments. Filipino wellness is rarely recognized as a signature tourism experience, while local healers, women, farmers, and artisans need more ways to earn from their knowledge.
                                </p>
                            </div>
                            <div>
                                <h3 className="mb-3 font-primary-title text-2xl text-accent">The idea</h3>
                                <p className="text-base leading-relaxed text-primary-text-color/75">
                                    TahaK, or <em>Tahanan sa Kalikasan</em>, is a wellness tourism booking platform connecting travelers with Filipino wellness, culture, and nature while creating livelihood opportunities in Dolores, Quezon.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. SDGs / IMPACT */}
            <section className="border-y border-border bg-white px-6 py-20 md:px-12 md:py-28">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-12 grid gap-8 md:grid-cols-12 md:items-end">
                        <h2 className="break-words font-primary-title text-4xl leading-tight text-accent sm:text-5xl md:col-span-6">A measure of what matters</h2>
                        <p className="max-w-2xl text-base leading-relaxed text-primary-text-color/75 md:col-span-6">
                            TahaK’s three-year roadmap aligns with the United Nations Sustainable Development Goals and connects community livelihoods with environmental stewardship.
                        </p>
                    </div>

                    <div className="mb-16 grid grid-cols-1 gap-0 border-y border-border md:grid-cols-3">
                        {sdgs.map((sdg, idx) => (
                            <div key={idx} className="flex items-center gap-5 border-b border-border py-7 last:border-b-0 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0 md:last:pr-0">
                                <img src={sdg.image} alt={`${sdg.code}: ${sdg.label}`} className="h-16 w-16 shrink-0 object-contain" />
                                <div>
                                    <p className="text-sm text-primary">{sdg.code}</p>
                                    <p className="mt-1 text-lg font-semibold leading-snug text-primary-text-color">{sdg.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid gap-10 md:grid-cols-2 md:gap-16">
                        <div className="border-t-2 border-primary pt-5">
                            <p className="font-primary-title text-3xl text-primary">Year 1</p>
                            <p className="mt-4 text-base leading-relaxed text-primary-text-color/80">
                                Engage <strong>10 community members</strong> in paid work and complete{" "}
                                <strong>50 bookings</strong>. Allocate <strong>5% of revenue</strong> to LABB’s
                                conservation initiatives.
                            </p>
                        </div>
                        <div className="border-t-2 border-accent pt-5">
                            <p className="font-primary-title text-3xl text-accent">Year 3</p>
                            <p className="mt-4 text-base leading-relaxed text-primary-text-color/80">
                                Grow to <strong>20 community members</strong> and <strong>110 bookings</strong>.
                                Scale LABB allocation to <strong>10% of revenue</strong>, supporting deeper
                                environmental stewardship.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. TEAM MEMBERS */}
            <section className="px-6 py-20 md:px-12 md:py-28">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-10 max-w-3xl">
                        <h2 className="break-words font-primary-title text-4xl leading-tight text-accent sm:text-5xl">Meet the TahaK team</h2>
                        <p className="mt-4 text-base leading-relaxed text-primary-text-color/75">
                            Choose a portrait to hear a greeting and read each member’s profile.
                        </p>
                    </div>
                    <TeamNetwork />
                </div>
            </section>

            {/* 5. CLOSING CTA — Link back to Our Story / Explore */}
            <section className="px-6 py-16 md:px-12 md:py-24">
                <div className="mx-auto flex max-w-7xl flex-col gap-8 border-t border-border pt-8 md:flex-row md:items-end md:justify-between">
                    <p className="max-w-2xl text-base leading-relaxed text-primary-text-color/70">
                        Curious about the mission and vision that drives this team? Read the full story behind TahaK —
                        our philosophy, values, and the community we’re building together.
                    </p>
                    <div className="flex flex-col gap-4 sm:flex-row">
                        <Link
                            to="/our-story"
                                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-primary px-8 py-3.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                        >
                            <span>Read Our Story</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            to="/packages"
                                className="inline-flex items-center justify-center gap-2.5 rounded-full border border-border bg-white px-8 py-3.5 text-sm font-bold text-accent shadow-sm transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                        >
                            <span>Explore Packages</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
