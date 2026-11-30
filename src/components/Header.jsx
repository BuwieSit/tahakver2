/* Hallmark · component: story navigation dropdown · genre: editorial · theme: Garden (existing tokens) · states: 8 · contrast: inherited from current header theme · v2.0.0 */
/* Hallmark · critique: keep existing chrome and make the submenu reachable by pointer, keyboard, and touch */
/* Hallmark · waive 26b · the header has no disabled destinations or controls · disabled styling would imply a route is unavailable */
/* Hallmark · waive 29 · the scrolled header already uses a frosted surface · keep the existing backdrop treatment */
/* Hallmark · waive F24 · the scrolled header already pairs a border and shadow · preserve the established chrome */
import logo from '../assets/tahak_logo.png';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useScrollPosition } from '../hooks/useScrollPosition';
import { useLanguage } from '../contexts/LanguageContext';
import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { supabase } from '../supaBaseClient';

export default function Header() {
    const { scrollY } = useScrollPosition();
    const isScrolled = scrollY > 50;
    const location = useLocation();
    const { language, setLanguage, t } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isStoryMenuOpen, setIsStoryMenuOpen] = useState(false);
    const [user, setUser] = useState(null);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const userMenuRef = useRef(null);
    const navigate = useNavigate();

    // Listen for auth state changes
    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => setUser(user ?? null));

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });
        return () => subscription.unsubscribe();
    }, []);

    // Close user menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
                setIsUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        setIsUserMenuOpen(false);
        navigate('/');
    };

    const userInitial = user
        ? (user.user_metadata?.full_name?.charAt(0) ?? user.email?.charAt(0) ?? '').toUpperCase()
        : null;

    const languageCodes = {
        EN: "EN",
        UK: "UK",
        FR: "FR",
        KO: "KO",
        JA: "JA"
    };

    // Define pages that have a dark hero section at the top
    const isHeroPage = location.pathname === '/' || location.pathname === '/our-story' || location.pathname === '/landing' || location.pathname === '/our-team';
    
    // Determine text and button colors based on scroll and page type
    const textColor = isScrolled 
        ? "text-accent" 
        : (isHeroPage ? "text-white" : "text-accent");
    
    const navItemActiveColor = isScrolled 
        ? "text-primary bg-primary/10" 
        : (isHeroPage ? "text-white bg-white/20" : "text-primary bg-primary/10");

    const navItemIdleColor = isScrolled 
        ? "text-accent hover:text-primary hover:bg-primary/5" 
        : (isHeroPage ? "text-white/80 hover:text-white hover:bg-white/10" : "text-accent hover:text-primary hover:bg-primary/5");

    const isStorySectionActive = ['/our-story', '/our-team', '/partners'].includes(location.pathname);

    return (
        <header className={`fixed top-0 left-0 right-0 z-[1000] transition-colors duration-500 ease-in-out px-6 md:px-16 w-full`}>
            <div className={`max-w-7xl mx-auto flex items-center justify-between transition-[background-color,box-shadow,border-color] duration-500 ease-in-out rounded-full px-10 mt-5
                ${isScrolled 
                ? "py-4 bg-white/90 backdrop-blur-xl shadow-xs shadow-primary border-b border-primary/50" 
                : "py-6 bg-transparent"}
            `}>
                {/* Logo Section */}
                <Link to="/" className="flex items-center gap-3 group shrink-0">
                    <div className={`relative overflow-hidden rounded-xl p-1 transition-transform group-hover:scale-110 shadow-sm ${isScrolled || !isHeroPage ? "bg-primary/20" : "bg-white/20"}`}>
                        <img src={logo} alt="TahaK Logo" className="w-10 h-10 md:w-12 md:h-12 object-contain" />
                    </div>
                    <span className={`text-xl md:text-2xl font-primary-title font-bold tracking-tight ${textColor} drop-shadow-sm`}>
                        TahaK
                    </span>
                </Link>

                {/* Desktop Navigation Section */}
                <nav className="hidden lg:block">
                    <ul className="flex items-center gap-2">
                        <NavItem link={'/'} active={location.pathname === '/'} idleClass={navItemIdleColor} activeClass={navItemActiveColor} isScrolled={isScrolled} isHeroPage={isHeroPage} label={t.home} />
                        <li className="relative group/story">
                            <Link
                                to="/our-story"
                                className={`relative inline-flex items-center gap-1 px-5 py-2 rounded-full text-sm font-bold transition-colors duration-300 ${isStorySectionActive ? navItemActiveColor : navItemIdleColor}`}
                            >
                                {t.ourStory}
                                <ChevronDown size={14} aria-hidden="true" />
                                {isStorySectionActive && (
                                    <span className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full shadow-sm ${isScrolled || !isHeroPage ? "bg-primary" : "bg-white"}`} />
                                )}
                            </Link>
                            <ul className="invisible absolute left-0 top-full z-50 min-w-48 translate-y-1 rounded-2xl border border-border bg-surface p-2 opacity-0 shadow-xl transition-[opacity,transform,visibility] duration-150 group-hover/story:visible group-hover/story:translate-y-0 group-hover/story:opacity-100 group-focus-within/story:visible group-focus-within/story:translate-y-0 group-focus-within/story:opacity-100">
                                <StoryDropdownLink link="/our-story" active={location.pathname === '/our-story'} label={t.ourStory} />
                                <StoryDropdownLink link="/our-team" active={location.pathname === '/our-team'} label={t.ourTeam} />
                                <StoryDropdownLink link="/partners" active={location.pathname === '/partners'} label={t.partners} />
                            </ul>
                        </li>
                        <NavItem link={'/packages'} active={location.pathname === '/packages'} idleClass={navItemIdleColor} activeClass={navItemActiveColor} isScrolled={isScrolled} isHeroPage={isHeroPage} label={t.packages} />
                        <NavItem link={'/create'} active={location.pathname === '/create'} idleClass={navItemIdleColor} activeClass={navItemActiveColor} isScrolled={isScrolled} isHeroPage={isHeroPage} label={t.create} />
                        <NavItem link={'/faqs'} active={location.pathname === '/faqs'} idleClass={navItemIdleColor} activeClass={navItemActiveColor} isScrolled={isScrolled} isHeroPage={isHeroPage} label={t.faqs} />
                    </ul>
                </nav>

                {/* Language Switcher & CTA */}
                <div className="flex items-center gap-2 md:gap-4 relative">
                    <button
                        type="button"
                        aria-label={`Language: ${language}`}
                        onClick={() => setIsOpen(!isOpen)}
                        className={`flex items-center gap-1 md:gap-2 px-2 md:px-3 py-2 rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${isScrolled || !isHeroPage ? "hover:bg-primary/10" : "hover:bg-white/10"}`}
                    >
                        <span className="text-lg md:text-xl">{languageCodes[language]}</span>
                        <ChevronDown size={14} className={textColor} />
                    </button>

                    {isOpen && (
                        <div className="absolute top-full right-16 mt-2 bg-white rounded-xl shadow-xl p-2 min-w-[120px] z-50">
                            {Object.entries(languageCodes).map(([key, code]) => (
                                <button 
                                    key={key}
                                    type="button"
                                    onClick={() => { setLanguage(key); setIsOpen(false); }}
                                    className="flex items-center gap-3 w-full p-2 hover:bg-background rounded-lg text-sm font-bold text-accent disabled:cursor-not-allowed disabled:opacity-55"
                                >
                                    {code} {key === "EN" ? "English" : key === "UK" ? "UK English" : key === "FR" ? "French" : key === "KO" ? "Korean" : "Japanese"}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Auth control — desktop */}
                    {user ? (
                        <div className="relative hidden sm:block" ref={userMenuRef}>
                            {/* Avatar button */}
                            <button
                                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                aria-label="Open account menu"
                                aria-expanded={isUserMenuOpen}
                                className={`
                                    w-10 h-10 rounded-full flex items-center justify-center
                                    font-bold text-sm transition-all
                                    ${isScrolled || !isHeroPage
                                        ? 'bg-primary text-white hover:bg-accent'
                                        : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'}
                                `}
                            >
                                {userInitial}
                            </button>

                            {/* Dropdown */}
                            {isUserMenuOpen && (
                                <div className="absolute right-0 top-12 w-48 bg-white rounded-2xl shadow-xl border border-border p-2 z-50 animate__animated animate__fadeIn animate__faster">
                                    <div className="px-3 py-2 mb-1 border-b border-border">
                                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                                    </div>
                                    <Link
                                        to="/profile"
                                        onClick={() => setIsUserMenuOpen(false)}
                                        className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-accent hover:bg-background hover:text-primary transition-colors"
                                    >
                                        My Profile
                                    </Link>
                                    <Link
                                        to="/booking"
                                        onClick={() => setIsUserMenuOpen(false)}
                                        className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-accent hover:bg-background hover:text-primary transition-colors"
                                    >
                                        Book a Tour
                                    </Link>
                                    <button
                                        onClick={handleSignOut}
                                        className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors mt-1"
                                    >
                                        Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link to="/access" className="hidden sm:block">
                            <button className={`
                                px-6 md:px-8 py-2 md:py-2.5 rounded-full font-bold text-xs md:text-sm transition-transform duration-300 transform hover:scale-105 active:scale-95 shadow-md disabled:cursor-not-allowed disabled:opacity-55
                                ${isScrolled || !isHeroPage
                                    ? "bg-primary text-white hover:bg-primary/90"
                                    : "bg-white text-primary hover:bg-white/90"}
                            `}>
                                {t.signIn}
                            </button>
                        </Link>
                    )}

                    {/* Hamburger Menu Button */}
                    <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className={`p-2 rounded-lg lg:hidden transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${isScrolled || !isHeroPage ? "hover:bg-primary/10" : "hover:bg-white/10"}`}
                    >
                        {isMenuOpen ? <X className={textColor} /> : <Menu className={textColor} />}
                    </button>
                </div>
            </div>

            {/* Mobile Navigation Menu */}
            {isMenuOpen && (
                <div className="lg:hidden absolute top-full left-0 w-full bg-white shadow-2xl animate-in slide-in-from-top duration-300 border-t border-gray-100 overflow-hidden">
                    <nav className="p-6">
                        <ul className="flex flex-col gap-1">
                            <MobileNavItem link={'/'} onClick={() => setIsMenuOpen(false)} label={t.home} active={location.pathname === '/'} />
                            <li>
                                <div className={`flex items-center rounded-xl ${isStorySectionActive ? "bg-primary/10 text-primary" : "text-accent hover:bg-gray-50"}`}>
                                    <Link
                                        to="/our-story"
                                        onClick={() => { setIsMenuOpen(false); setIsStoryMenuOpen(false); }}
                                        className="flex min-h-12 flex-1 items-center px-4 py-3 text-lg font-bold"
                                    >
                                        {t.ourStory}
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => setIsStoryMenuOpen(!isStoryMenuOpen)}
                                        aria-expanded={isStoryMenuOpen}
                                        aria-controls="mobile-story-submenu"
                                        aria-label={isStoryMenuOpen ? `Close ${t.ourStory} menu` : `Open ${t.ourStory} menu`}
                                        className="mr-2 flex h-11 w-11 items-center justify-center rounded-lg transition-colors hover:bg-primary/10 active:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-55"
                                    >
                                        <ChevronDown size={18} className={`transition-transform ${isStoryMenuOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                                    </button>
                                </div>
                                <ul id="mobile-story-submenu" className={`${isStoryMenuOpen ? "block" : "hidden"} ml-4 mt-1 border-l border-border pl-2`}>
                                    <MobileNavItem link="/our-story" onClick={() => { setIsMenuOpen(false); setIsStoryMenuOpen(false); }} label={t.ourStory} active={location.pathname === '/our-story'} compact />
                                    <MobileNavItem link="/our-team" onClick={() => { setIsMenuOpen(false); setIsStoryMenuOpen(false); }} label={t.ourTeam} active={location.pathname === '/our-team'} compact />
                                    <MobileNavItem link="/partners" onClick={() => { setIsMenuOpen(false); setIsStoryMenuOpen(false); }} label={t.partners} active={location.pathname === '/partners'} compact />
                                </ul>
                            </li>
                            <MobileNavItem link={'/packages'} onClick={() => setIsMenuOpen(false)} label={t.packages} active={location.pathname === '/packages'} />
                            <MobileNavItem link={'/create'} onClick={() => setIsMenuOpen(false)} label={t.create} active={location.pathname === '/create'} />
                            <MobileNavItem link={'/faqs'} onClick={() => setIsMenuOpen(false)} label={t.faqs} active={location.pathname === '/faqs'} />
                            <li className="mt-4 sm:hidden">
                                {user ? (
                                    <div className="space-y-2">
                                        <Link to="/profile" onClick={() => setIsMenuOpen(false)}>
                                            <button className="w-full bg-background border border-border text-accent py-4 rounded-xl font-bold">
                                                My Profile
                                            </button>
                                        </Link>
                                        <button
                                            onClick={() => { handleSignOut(); setIsMenuOpen(false); }}
                                            className="w-full bg-red-50 text-red-500 py-4 rounded-xl font-bold"
                                        >
                                            Sign Out
                                        </button>
                                    </div>
                                ) : (
                                    <Link to="/access" onClick={() => setIsMenuOpen(false)}>
                                        <button className="w-full bg-primary text-white py-4 rounded-xl font-bold shadow-lg shadow-primary/20">
                                            {t.signIn}
                                        </button>
                                    </Link>
                                )}
                            </li>
                        </ul>
                    </nav>
                </div>
            )}
        </header>
    );
}

export function NavItem({ link, active, idleClass, activeClass, isScrolled, isHeroPage, label }) {
    return (
        <li>
            <Link 
                to={link} 
                className={`
                    relative px-5 py-2 rounded-full text-sm font-bold transition-colors duration-300
                    ${active ? activeClass : idleClass}
                `}
            >
                {label}
                {active && (
                    <span className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full shadow-sm ${isScrolled || !isHeroPage ? "bg-primary" : "bg-white"}`} />
                )}
            </Link>
        </li>
    );
}

function StoryDropdownLink({ link, active, label }) {
    return (
        <li>
            <Link
                to={link}
                className={`block rounded-xl px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${active ? "bg-primary/10 text-primary" : "text-accent hover:bg-background hover:text-primary active:bg-primary/15"}`}
            >
                {label}
            </Link>
        </li>
    );
}

function MobileNavItem({ link, onClick, label, active, compact = false }) {
    return (
        <li>
            <Link 
                to={link} 
                onClick={onClick}
                className={`
                    flex min-h-11 items-center w-full rounded-xl ${compact ? "px-4 py-2.5 text-base" : "px-4 py-4 text-lg"} font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
                    ${active ? "bg-primary/10 text-primary" : "text-accent hover:bg-gray-50 active:bg-primary/10"}
                `}
            >
                {label}
            </Link>
        </li>
    );
}
