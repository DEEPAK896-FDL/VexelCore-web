import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { RequireAuth } from '../components/auth/RequireAuth';
import { useAuthStore } from '../lib/store/authStore';

describe('RequireAuth', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('redirects unauthenticated users to /login?next=<path>', () => {
    useAuthStore.setState({ user: null, initialized: true, isLoading: false });

    render(
      <MemoryRouter initialEntries={['/app/scanner']}>
        <Routes>
          <Route
            path="/app/scanner"
            element={
              <RequireAuth>
                <div>Protected Scanner</div>
              </RequireAuth>
            }
          />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('renders protected content when authenticated', () => {
    useAuthStore.setState({
      user: {
        id: 'usr_1',
        name: 'Guest Evaluator',
        email: 'evaluator@vexelcore.demo',
        role: 'evaluator',
      },
      initialized: true,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/app/scanner']}>
        <Routes>
          <Route
            path="/app/scanner"
            element={
              <RequireAuth>
                <div>Protected Scanner</div>
              </RequireAuth>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Protected Scanner')).toBeInTheDocument();
  });
});
