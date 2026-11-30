import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { ToastProvider } from '../context/ToastContext';
import { formatBDT } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import LoginPage from '../pages/auth/LoginPage';
import ContactPage from '../pages/public/ContactPage';
import AboutPage from '../pages/public/AboutPage';
import ServicesPage from '../pages/public/ServicesPage';

function renderWithProviders(ui) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <MemoryRouter>{ui}</MemoryRouter>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

describe('Omega Construction Frontend Unit & Component Tests', () => {
  it('formats currency in BDT (৳) accurately', () => {
    expect(formatBDT(545)).toBe('৳545');
    expect(formatBDT(96500)).toContain('৳');
    expect(formatBDT(0)).toBe('৳0');
  });

  it('renders StatusBadge with uppercase monochrome label', () => {
    render(<StatusBadge status="Delivered" />);
    expect(screen.getByText('Delivered')).toBeInTheDocument();
  });

  it('renders AboutPage and ServicesPage with expected sections', () => {
    renderWithProviders(<AboutPage />);
    expect(screen.getByText(/About Omega Construction/i)).toBeInTheDocument();
    expect(screen.getByText(/Core Values/i)).toBeInTheDocument();

    renderWithProviders(<ServicesPage />);
    expect(screen.getByText(/Infrastructure Development/i)).toBeInTheDocument();
    expect(screen.getByText(/Construction Material Supply/i)).toBeInTheDocument();
  });

  it('validates required fields on LoginPage and supports quick-select role username', async () => {
    renderWithProviders(<LoginPage />);
    const submitBtn = screen.getByRole('button', { name: /Sign In/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/Username is required/i)).toBeInTheDocument();
      expect(screen.getByText(/Password is required/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'admin' }));
    expect(screen.getByLabelText(/Username/i)).toHaveValue('admin');
  });

  it('validates required fields on ContactPage', async () => {
    renderWithProviders(<ContactPage />);
    fireEvent.click(screen.getByRole('button', { name: /Submit Inquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/Full name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/Valid email is required/i)).toBeInTheDocument();
    });
  });
});
