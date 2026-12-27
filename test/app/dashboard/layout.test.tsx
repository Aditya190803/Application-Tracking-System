import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { mockUseUser } = vi.hoisted(() => ({ mockUseUser: vi.fn(() => ({ id: 'user-1' })) }));

vi.mock('@stackframe/stack', () => ({ useUser: mockUseUser }));

import DashboardLayout from '@/app/dashboard/layout';

describe('DashboardLayout', () => {
  it('sends signed-out visitors to sign-in and shows the page to everyone else', () => {
    render(<DashboardLayout><p>Your scans</p></DashboardLayout>);

    expect(mockUseUser).toHaveBeenCalledWith({ or: 'redirect' });
    expect(screen.getByText('Your scans')).toBeTruthy();
  });
});
