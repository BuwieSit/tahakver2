import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Packages, { 
    getPackageCategory, 
    getPackageInclusions, 
    getPackageItinerary 
} from '../pages/TouristPages/Packages';
import { DataProvider } from '../contexts/DataContext';
import { LanguageProvider } from '../contexts/LanguageContext';

const mockNavigate = vi.fn();
const { mockAuthUser, mockAuthListener, mockOrder, mockEq } = vi.hoisted(() => ({
    mockAuthUser: vi.fn().mockResolvedValue({ data: { user: null } }),
    mockAuthListener: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    mockOrder: vi.fn().mockResolvedValue({ data: null, error: null }),
    mockEq: vi.fn(() => ({ order: mockOrder })),
}));

vi.mock('../supaBaseClient', () => ({
    supabase: {
        auth: {
            getUser: mockAuthUser,
            onAuthStateChange: mockAuthListener,
        },
        from: vi.fn(() => ({
            select: vi.fn(() => ({ eq: mockEq, order: mockOrder })),
        })),
    },
}));

vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

describe('Packages Helper Functions', () => {
    describe('getPackageCategory', () => {
        it('identifies 3D2N packages', () => {
            expect(getPackageCategory({ title: 'Kapwa Package (3D2N)', duration: '3 Days, 2 Nights' })).toBe('3D2N Retreat');
        });

        it('identifies 2D1N packages', () => {
            expect(getPackageCategory({ title: 'Ugnayan Package (2D1N)', duration: '2 Days, 1 Night' })).toBe('2D1N Sanctuary');
        });

        it('identifies Day Tour packages', () => {
            expect(getPackageCategory({ title: 'Sama-Sama Package (Day Tour)', duration: 'Day Tour' })).toBe('Day Tour');
        });

        it('defaults to Wellness Tour for generic packages', () => {
            expect(getPackageCategory({ title: 'Forest Immersion', duration: 'Custom' })).toBe('Wellness Tour');
        });
    });

    describe('getPackageInclusions', () => {
        it('returns preset inclusions for ID 1 (Kapwa)', () => {
            const inclusions = getPackageInclusions({ id: 1 });
            expect(inclusions).toContain('Mt. Banahaw guided trek with Pamumuwesto');
            expect(inclusions).toContain('Banahaw Circle Nature Retreat stay (2 Nights)');
        });

        it('returns preset inclusions for ID 2 (Ugnayan)', () => {
            const inclusions = getPackageInclusions({ id: 2 });
            expect(inclusions).toContain('Banahaw Circle Nature Retreat stay (1 Night)');
            expect(inclusions).toContain('Arnis stick yoga & Mt. Banahaw forest bathing');
        });

        it('returns preset inclusions for ID 3 (Sama-Sama)', () => {
            const inclusions = getPackageInclusions({ id: 3 });
            expect(inclusions).toContain('Mt. Banahaw guided trek with folklore storytelling');
            expect(inclusions).toContain('Kawa bath with complimentary coconut treat');
        });

        it('returns fallback inclusions for unknown custom ID', () => {
            const inclusions = getPackageInclusions({ id: 999 });
            expect(inclusions.length).toBeGreaterThan(0);
            expect(inclusions[0]).toBe('Accredited local eco-guide & safety steward');
        });
    });

    describe('getPackageItinerary', () => {
        it('returns preset daily itinerary breakdown for ID 1 (Kapwa)', () => {
            const itinerary = getPackageItinerary({ id: 1 });
            expect(itinerary.length).toBe(3);
            expect(itinerary[0].title).toContain('Tangan ni Ama');
            expect(itinerary[1].title).toContain('Kalinga ni Inay');
            expect(itinerary[2].title).toContain('Yapak ni Bunso');
        });

        it('returns preset daily itinerary breakdown for ID 2 (Ugnayan)', () => {
            const itinerary = getPackageItinerary({ id: 2 });
            expect(itinerary.length).toBe(2);
            expect(itinerary[0].title).toContain('Sandigan kay Kuya');
            expect(itinerary[1].title).toContain('Paghilom kay Ate');
        });

        it('returns preset itinerary steps for ID 3 (Sama-Sama)', () => {
            const itinerary = getPackageItinerary({ id: 3 });
            expect(itinerary.length).toBe(2);
            expect(itinerary[0].title).toContain('Sulyap ng Tahanan');
        });

        it('returns fallback itinerary for unknown custom ID', () => {
            const itinerary = getPackageItinerary({ id: 999, title: 'Custom Tour', desc: 'A nice day' });
            expect(itinerary.length).toBe(3);
            expect(itinerary[0].title).toBe('Basecamp Arrival & Briefing');
        });
    });
});

describe('Packages Component UI', () => {
    beforeEach(() => {
        mockNavigate.mockClear();
        mockAuthUser.mockClear();
        mockAuthListener.mockClear();
        mockOrder.mockClear();
        mockEq.mockClear();
    });

    const renderPackages = () => {
        return render(
            <MemoryRouter>
                <LanguageProvider>
                    <DataProvider>
                        <Packages />
                    </DataProvider>
                </LanguageProvider>
            </MemoryRouter>
        );
    };

    it('renders the header title and description without a hero banner', () => {
        renderPackages();
        expect(screen.getByRole('heading', { level: 1, name: 'Three journeys into Banahaw' })).toBeInTheDocument();
        expect(screen.getByText(/Hilot, Kawa soaks, forest bathing, and FarmKO meals on Mount Banahaw/i)).toBeInTheDocument();
    });

    it('renders the optional package enrichment highlights', () => {
        renderPackages();
        expect(screen.getByText('Optional enrichments on any package')).toBeInTheDocument();
        expect(screen.getByText('Baybayin Affirmation — calligraphy of your chosen word')).toBeInTheDocument();
        expect(screen.getByText('Native Tree Planting — take a seedling home')).toBeInTheDocument();
        expect(screen.getByText('Flexible reschedule — change your dates at no fee')).toBeInTheDocument();
    });

    it('renders the 3 official packages from TOUR_PACKAGES.md', () => {
        renderPackages();
        expect(screen.getByRole('heading', { level: 2, name: 'Kapwa Package (3D2N)' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: 'Ugnayan Package (2D1N)' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: 'Sama-Sama Package (Day Tour)' })).toBeInTheDocument();
    });

    it('filters packages dynamically through search input', () => {
        renderPackages();
        const searchInput = screen.getByPlaceholderText('Search packages');
        
        fireEvent.change(searchInput, { target: { value: 'Kapwa' } });
        expect(screen.getByText('1 of 3 packages')).toBeInTheDocument();
        expect(screen.queryByRole('heading', { level: 2, name: 'Sama-Sama Package (Day Tour)' })).not.toBeInTheDocument();
    });

    it('displays empty state and allows resetting filters', () => {
        renderPackages();
        const searchInput = screen.getByPlaceholderText('Search packages');
        
        fireEvent.change(searchInput, { target: { value: 'NonexistentExperience12345' } });
        expect(screen.getByText('No matching packages')).toBeInTheDocument();

        const clearBtn = screen.getByRole('button', { name: /Show all packages/i });
        fireEvent.click(clearBtn);
        expect(screen.getByText('3 of 3 packages')).toBeInTheDocument();
    });

    it('opens Quick View modal with itinerary when "Full itinerary" is clicked', () => {
        renderPackages();
        const viewDetailsButtons = screen.getAllByRole('button', { name: /Full itinerary/i });
        fireEvent.click(viewDetailsButtons[0]);

        expect(screen.getByText(/What.s Included/i)).toBeInTheDocument();
        expect(screen.getByText("Daily Breakdown & Rituals")).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Proceed to Book/i })).toBeInTheDocument();

        // Close modal
        const closeBtn = screen.getByLabelText('Close modal');
        fireEvent.click(closeBtn);
        expect(screen.queryByText(/What.s Included/i)).not.toBeInTheDocument();
    });

    it('navigates to /booking with selectedPackage state when "Book Now" is clicked', () => {
        renderPackages();
        const bookNowButtons = screen.getAllByRole('button', { name: /Book Now/i });
        fireEvent.click(bookNowButtons[0]);

        expect(mockNavigate).toHaveBeenCalledWith('/booking', expect.objectContaining({
            state: expect.objectContaining({
                selectedPackage: expect.objectContaining({ id: 1 })
            })
        }));
    });

    it('navigates to /create when the custom builder button is clicked', () => {
        renderPackages();
        const customBtn = screen.getByRole('button', { name: /Start building/i });
        fireEvent.click(customBtn);

        expect(mockNavigate).toHaveBeenCalledWith('/create');
    });

    it('toggles FAQ accordions', () => {
        renderPackages();
        const faqQuestion = screen.getByText(/What makes Tahak's three packages distinct\?/i);
        fireEvent.click(faqQuestion);

        expect(screen.getByText(/Kapwa \(3D2N\), Ugnayan \(2D1N\), and Sama-Sama \(Day Tour\) bring together/i)).toBeInTheDocument();
    });
});
