import { render, screen } from '@testing-library/react';
import { type ReactNode, useInsertionEffect } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockUseUser, mockGetUser, mockApp } = vi.hoisted(() => {
  const getUser = vi.fn();
  return { mockUseUser: vi.fn(), mockGetUser: getUser, mockApp: { getUser } };
});

vi.mock('@stackframe/stack', () => ({ useStackApp: () => mockApp, useUser: mockUseUser }));

import DashboardLayout from '@/app/dashboard/layout';

// A link click renders the new page first and changes the address as it is shown.
function LinkClick({ children }: { children: ReactNode }) {
  useInsertionEffect(() => window.history.pushState(null, '', '/dashboard/analysis'), []);
  return children;
}

describe('DashboardLayout', () => {
  beforeEach(() => {
    mockUseUser.mockReset();
    mockGetUser.mockReset();
    window.history.replaceState(null, '', '/how-it-works');
  });

  it('shows the page to people who are signed in', () => {
    mockUseUser.mockReturnValue({ id: 'user-1' });
    render(<DashboardLayout><p>Your scans</p></DashboardLayout>);

    expect(screen.getByText('Your scans')).toBeTruthy();
    expect(mockGetUser).not.toHaveBeenCalled();
  });

  it('sends signed-out visitors to sign-in from the page they chose', () => {
    let leftFrom = '';
    mockUseUser.mockReturnValue(null);
    mockGetUser.mockImplementation(async () => { leftFrom = window.location.pathname; });
    render(<LinkClick><DashboardLayout><p>Your scans</p></DashboardLayout></LinkClick>);

    expect(screen.queryByText('Your scans')).toBeNull();
    expect(mockGetUser).toHaveBeenCalledWith({ or: 'redirect' });
    expect(leftFrom).toBe('/dashboard/analysis');
  });
});
