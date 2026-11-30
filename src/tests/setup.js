import '@testing-library/jest-dom';

// Mock assets imported by DataContext and pages (Vite handles these, jsdom does not)
vi.mock('../assets/pictures/farm.jpg', () => ({ default: 'farm.jpg' }));
vi.mock('../assets/pictures/forestbath.jpg', () => ({ default: 'forestbath.jpg' }));
vi.mock('../assets/pictures/trek.jpg', () => ({ default: 'trek.jpg' }));
vi.mock('../assets/pictures/tea.jpg', () => ({ default: 'tea.jpg' }));
vi.mock('../assets/pictures/sound.jpg', () => ({ default: 'sound.jpg' }));
vi.mock('../assets/pictures/hilot.png', () => ({ default: 'hilot.png' }));
vi.mock('../assets/TOUR_PACKAGES/kapwa1.png', () => ({ default: 'kapwa1.png' }));
vi.mock('../assets/TOUR_PACKAGES/kapwa2.png', () => ({ default: 'kapwa2.png' }));
vi.mock('../assets/TOUR_PACKAGES/ugnayan1.png', () => ({ default: 'ugnayan1.png' }));
vi.mock('../assets/TOUR_PACKAGES/ugnayan2.png', () => ({ default: 'ugnayan2.png' }));
vi.mock('../assets/TOUR_PACKAGES/samasama1.png', () => ({ default: 'samasama1.png' }));
vi.mock('../assets/TOUR_PACKAGES/samasama2.png', () => ({ default: 'samasama2.png' }));
vi.mock('../assets/tahak_logo.png', () => ({ default: 'tahak_logo.png' }));
vi.mock('../assets/mountain.jpg', () => ({ default: 'mountain.jpg' }));
vi.mock('../assets/sta_lucia.jpg', () => ({ default: 'sta_lucia.jpg' }));
vi.mock('../assets/rocks.webp', () => ({ default: 'rocks.webp' }));
vi.mock('../assets/fb_icon.png', () => ({ default: 'fb_icon.png' }));
vi.mock('../assets/email_icon.png', () => ({ default: 'email_icon.png' }));
vi.mock('../assets/ig_icon.png', () => ({ default: 'ig_icon.png' }));
vi.mock('../assets/SDG/sdg3.webp', () => ({ default: 'sdg3.webp' }));
vi.mock('../assets/SDG/sdg8.webp', () => ({ default: 'sdg8.webp' }));
vi.mock('../assets/SDG/sdg11.webp', () => ({ default: 'sdg11.webp' }));
vi.mock('../assets/LABB.jpg', () => ({ default: 'LABB.jpg' }));
vi.mock('../assets/KALIPI.jpg', () => ({ default: 'KALIPI.jpg' }));

// Global mock for IntersectionObserver (constructor class)
class MockIntersectionObserver {
  constructor(callback, options) {
    this.callback = callback;
    this.options = options;
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
if (!globalThis.IntersectionObserver) {
  globalThis.IntersectionObserver = MockIntersectionObserver;
}

// Silence expected console.error calls from DataContext localStorage fallback
beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});
