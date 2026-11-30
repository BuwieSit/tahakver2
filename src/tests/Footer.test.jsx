import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Footer from '../components/Footer';

describe('Footer', () => {
  const renderFooter = () =>
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

  it('renders without crashing', () => {
    renderFooter();
    expect(screen.getByAltText('Tahak Logo')).toBeInTheDocument();
  });

  it('renders Quick Links and Support sections', () => {
    renderFooter();
    expect(screen.getByText('Quick Links')).toBeInTheDocument();
    expect(screen.getByText('Support')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Our Story')).toBeInTheDocument();
    expect(screen.getByText('Packages')).toBeInTheDocument();
    expect(screen.getByText('FAQs')).toBeInTheDocument();
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
  });

  it('renders email contact link', () => {
    renderFooter();
    const emailLink = screen.getByRole('link', { name: /tahak\.kalikasan@gmail\.com/i });
    expect(emailLink).toBeInTheDocument();
    expect(emailLink).toHaveAttribute('href', 'mailto:tahak.kalikasan@gmail.com');
    expect(screen.getByAltText('Email')).toBeInTheDocument();
  });

  it('renders Facebook social link with icon', () => {
    renderFooter();
    const fbImg = screen.getByAltText('Facebook');
    expect(fbImg).toBeInTheDocument();
    const fbLink = fbImg.closest('a');
    expect(fbLink).toHaveAttribute('href', 'https://www.facebook.com/profile.php?id=61578753895819');
    expect(fbLink).toHaveAttribute('target', '_blank');
    expect(fbLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders Instagram social link with igIcon', () => {
    renderFooter();
    const igImg = screen.getByAltText('Instagram');
    expect(igImg).toBeInTheDocument();
    const igLink = igImg.closest('a');
    expect(igLink).toHaveAttribute('href', 'https://www.instagram.com/tahak.kalikasan');
    expect(igLink).toHaveAttribute('target', '_blank');
    expect(igLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(igLink).toHaveTextContent('TahaK');
  });
});
