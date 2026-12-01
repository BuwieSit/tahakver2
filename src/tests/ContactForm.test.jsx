import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { supabase } from '../supaBaseClient';
import ContactForm from '../components/ContactForm';

const { mockInsert } = vi.hoisted(() => ({ mockInsert: vi.fn() }));

vi.mock('../supaBaseClient', () => ({
  supabase: {
    from: vi.fn(() => ({ insert: mockInsert })),
  },
}));

describe('ContactForm', () => {
  beforeEach(() => {
    mockInsert.mockReset();
    mockInsert.mockResolvedValue({ error: null });
    vi.mocked(supabase.from).mockClear();
  });

  describe('initial render', () => {
    it('renders the heading "Have other inquiries?"', () => {
      render(<ContactForm />);
      expect(screen.getByText(/have other inquiries/i)).toBeInTheDocument();
    });

    it('renders Name, Email, and message inputs', () => {
      render(<ContactForm />);
      expect(screen.getByPlaceholderText('Your Name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Your Email')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('How can we help?')).toBeInTheDocument();
    });

    it('renders a "Send Message" submit button initially', () => {
      render(<ContactForm />);
      expect(screen.getByRole('button', { name: /send message/i })).toBeInTheDocument();
    });

    it('does not show success message initially', () => {
      render(<ContactForm />);
      expect(screen.queryByText(/message sent successfully/i)).not.toBeInTheDocument();
    });
  });

  describe('submission flow', () => {
    it('shows "Sending..." on the button while the insert is pending', () => {
      mockInsert.mockReturnValueOnce(new Promise(() => {}));
      render(<ContactForm />);

      fireEvent.submit(screen.getByPlaceholderText('Your Name').closest('form'));

      expect(screen.getByRole('button', { name: /sending/i })).toBeDisabled();
    });

    it('shows success after the Supabase insert succeeds', async () => {
      mockInsert.mockResolvedValueOnce({ error: null });
      render(<ContactForm />);

      fireEvent.submit(screen.getByPlaceholderText('Your Name').closest('form'));

      await waitFor(() => expect(screen.getByText(/message sent successfully/i)).toBeInTheDocument());
      expect(supabase.from).toHaveBeenCalledWith('contact_messages');
    });

    it('hides the form after submission succeeds', async () => {
      mockInsert.mockResolvedValueOnce({ error: null });
      render(<ContactForm />);

      fireEvent.submit(screen.getByPlaceholderText('Your Name').closest('form'));

      await waitFor(() => expect(screen.queryByPlaceholderText('Your Name')).not.toBeInTheDocument());
    });

    it('shows an error and keeps the form visible when the insert fails', async () => {
      mockInsert.mockResolvedValueOnce({ error: { message: 'DB error' } });
      render(<ContactForm />);

      fireEvent.submit(screen.getByPlaceholderText('Your Name').closest('form'));

      await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
      expect(screen.getByPlaceholderText('Your Name')).toBeInTheDocument();
    });
  });
});
