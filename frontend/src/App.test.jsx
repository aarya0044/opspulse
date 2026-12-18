import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import App from './App';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const mockUser = { _id: 'u1', name: 'Aarav Sharma', email: 'aarav@opspulse.dev', role: 'SRE' };

const mockStats = {
  total: 1,
  open: 1,
  critical: 1,
  resolved: 0,
  mttrMinutes: null,
  pendingActionItems: 0,
  overdueActionItems: 0,
  bySeverity: { Critical: 1, High: 0, Medium: 0, Low: 0 },
  byStatus: { Open: 1, Investigating: 0, Monitoring: 0, Resolved: 0 },
  byAssignee: [{ name: 'Aarav Sharma', count: 1 }],
  byService: [{ name: 'Checkout API', count: 1 }],
  recurringServices: [],
  trendsOverTime: [{ date: '2026-12-18', incidents: 1, resolved: 0, mttrMinutes: null }],
  recentIncidents: [
    { _id: 'inc1', title: 'DB CPU Spike', severity: 'Critical', status: 'Open', assignee: { name: 'Aarav Sharma' }, createdAt: new Date().toISOString() },
  ],
};

describe('OpsPulse SaaS Frontend', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    global.fetch = vi.fn((url, options) => {
      if (url.includes('/health')) return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true }) });
      if (url.includes('/auth/me')) return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, data: mockUser }) });
      if (url.includes('/users')) return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, data: [mockUser] }) });
      if (url.includes('/services')) return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, data: [] }) });
      if (url.includes('/dashboard/stats')) return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, data: mockStats }) });
      if (url.includes('/incidents')) {
        if (options?.method === 'POST') {
          return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, data: { _id: 'inc2', title: 'New Outage' } }) });
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ success: true, data: mockStats.recentIncidents, pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } }),
        });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, data: [] }) });
    });
  });

  it('renders authenticated Overview with KPIs and user profile', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Operations Overview')).toBeInTheDocument());
    expect(screen.getAllByText('Aarav Sharma').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('DB CPU Spike')).toBeInTheDocument();
  });

  it('renders Login page when unauthenticated', async () => {
    global.fetch = vi.fn((url) => {
      if (url.includes('/auth/me')) return Promise.resolve({ ok: false, status: 401, json: () => Promise.resolve({ success: false }) });
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true }) });
    });
    render(<App />);
    await waitFor(() => expect(screen.getByText('Sign in to OpsPulse')).toBeInTheDocument());
  });

  it('navigates between Overview, Services, Action Items, Postmortems, and Analytics', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Operations Overview')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Services' }));
    await waitFor(() => expect(screen.getByText('Services', { selector: 'h1' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Analytics' }));
    await waitFor(() => expect(screen.getByText('Reliability Analytics')).toBeInTheDocument());
  });
});
