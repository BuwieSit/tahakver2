import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Header from '../components/Header';
import { LanguageProvider } from '../contexts/LanguageContext';
import { supabase } from '../supaBaseClient';

vi.mock('../supaBaseClient', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(),
      onAuthStateChange: vi.fn(),
      signOut: vi.fn(),
    },
  },
}));

describe('Header Component', () => {
  let authChangeCallback;

  beforeEach(() => {
    vi.clearAllMocks();
    supabase.auth.getUser.mockResolvedValue({ data: { user: null } });
    supabase.auth.onAuthStateChange.mockImplementation((callback) => {
      authChangeCallback = callback;
      return {
        data: {
          subscription: {
            unsubscribe: vi.fn(),
          },
        },
      };
    });
    supabase.auth.signOut.mockResolvedValue({ error: null });
  });

  const renderHeader = () =>
    render(
      <MemoryRouter>
        <LanguageProvider>
          <Header />
        </LanguageProvider>
      </MemoryRouter>
    );

  it('renders Sign In button when user is logged out', async () => {
    renderHeader();

    await waitFor(() => {
      expect(screen.getAllByText('Sign In').length).toBeGreaterThan(0);
    });

    expect(screen.queryByLabelText('Open account menu')).not.toBeInTheDocument();
  });

  it('renders avatar button with user initial when user is logged in', async () => {
    const mockUser = {
      id: '123',
      email: 'juan@tahak.com',
      user_metadata: { full_name: 'Juan Dela Cruz' },
    };
    supabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } });

    renderHeader();

    await waitFor(() => {
      const avatarBtn = screen.getByLabelText('Open account menu');
      expect(avatarBtn).toBeInTheDocument();
      expect(avatarBtn).toHaveTextContent('J');
    });
  });

  it('falls back to email initial if full_name is missing', async () => {
    const mockUser = {
      id: '456',
      email: 'maria@example.com',
      user_metadata: {},
    };
    supabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } });

    renderHeader();

    await waitFor(() => {
      const avatarBtn = screen.getByLabelText('Open account menu');
      expect(avatarBtn).toBeInTheDocument();
      expect(avatarBtn).toHaveTextContent('M');
    });
  });

  it('toggles dropdown menu on avatar button click', async () => {
    const mockUser = {
      id: '123',
      email: 'tourist@tahak.com',
      user_metadata: { full_name: 'Tourist User' },
    };
    supabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } });

    renderHeader();

    const avatarBtn = await screen.findByLabelText('Open account menu');
    expect(screen.queryByText('tourist@tahak.com')).not.toBeInTheDocument();

    // Open dropdown
    fireEvent.click(avatarBtn);
    expect(screen.getByText('tourist@tahak.com')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /my profile/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /book a tour/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();

    // Close dropdown
    fireEvent.click(avatarBtn);
    expect(screen.queryByText('tourist@tahak.com')).not.toBeInTheDocument();
  });

  it('closes dropdown when clicking outside', async () => {
    const mockUser = {
      id: '123',
      email: 'outside@tahak.com',
      user_metadata: { full_name: 'Outside Clicker' },
    };
    supabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } });

    renderHeader();

    const avatarBtn = await screen.findByLabelText('Open account menu');
    fireEvent.click(avatarBtn);
    expect(screen.getByText('outside@tahak.com')).toBeInTheDocument();

    // Click outside
    fireEvent.mouseDown(document.body);
    expect(screen.queryByText('outside@tahak.com')).not.toBeInTheDocument();
  });

  it('calls signOut and closes dropdown when clicking Sign Out', async () => {
    const mockUser = {
      id: '123',
      email: 'signout@tahak.com',
      user_metadata: { full_name: 'Signout Tester' },
    };
    supabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } });

    renderHeader();

    const avatarBtn = await screen.findByLabelText('Open account menu');
    fireEvent.click(avatarBtn);

    const signOutBtn = screen.getByRole('button', { name: /sign out/i });
    fireEvent.click(signOutBtn);

    expect(supabase.auth.signOut).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByText('signout@tahak.com')).not.toBeInTheDocument();
    });
  });

  it('renders My Profile and Sign Out in mobile menu when logged in', async () => {
    const mockUser = {
      id: '123',
      email: 'mobile@tahak.com',
      user_metadata: { full_name: 'Mobile User' },
    };
    supabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } });

    renderHeader();

    // Wait for user to be loaded
    await screen.findByLabelText('Open account menu');

    // Open hamburger menu
    const buttons = screen.getAllByRole('button');
    // Find the hamburger toggle button (has SVG or is in mobile header)
    const hamburgerBtn = buttons.find((btn) => btn.querySelector('svg.lucide-menu'));
    expect(hamburgerBtn).toBeDefined();
    fireEvent.click(hamburgerBtn);

    // Mobile menu options should appear
    expect(screen.getByRole('button', { name: /my profile/i })).toBeInTheDocument();
    const signOutButtons = screen.getAllByRole('button', { name: /sign out/i });
    expect(signOutButtons.length).toBeGreaterThan(0);
  });
});
