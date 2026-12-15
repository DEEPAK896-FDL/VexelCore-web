/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { AppShell } from './AppShell';
import { Layout } from './Layout';
import { RequireAuth } from '../components/auth/RequireAuth';

const HomePage = lazy(() => import('../pages/HomePage'));
const SdkPage = lazy(() => import('../pages/SdkPage'));
const TrustPage = lazy(() => import('../pages/TrustPage'));
const EvidencePage = lazy(() => import('../pages/EvidencePage'));
const RoiPage = lazy(() => import('../pages/RoiPage'));
const PilotPage = lazy(() => import('../pages/PilotPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const SignupPage = lazy(() => import('../pages/SignupPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

const AppOverviewPage = lazy(() => import('../pages/app/AppOverviewPage'));
const AppScannerPage = lazy(() => import('../pages/app/AppScannerPage'));
const AppSimulatorPage = lazy(() => import('../pages/app/AppSimulatorPage'));
const AppSocPage = lazy(() => import('../pages/app/AppSocPage'));
const AppIntegrationPage = lazy(() => import('../pages/app/AppIntegrationPage'));
const AppSettingsPage = lazy(() => import('../pages/app/AppSettingsPage'));

function RouteFallback() {
  return (
    <div className="mx-auto max-w-content px-4 py-16 text-sm text-muted sm:px-6">
      Loading…
    </div>
  );
}

function withSuspense(element: React.ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{element}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: withSuspense(<HomePage />) },
      { path: 'docs', element: withSuspense(<SdkPage />) },
      { path: 'trust', element: withSuspense(<TrustPage />) },
      { path: 'evidence', element: withSuspense(<EvidencePage />) },
      { path: 'roi', element: withSuspense(<RoiPage />) },
      { path: 'pilot', element: withSuspense(<PilotPage />) },
      // Redirects from legacy public tool routes
      { path: 'live-demo', element: <Navigate to="/app/scanner" replace /> },
      { path: 'attack-simulator', element: <Navigate to="/app/simulator" replace /> },
      { path: 'soc-console', element: <Navigate to="/app/soc" replace /> },
      { path: 'sdk', element: <Navigate to="/docs" replace /> },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
  {
    path: '/login',
    element: withSuspense(<LoginPage />),
  },
  {
    path: '/signup',
    element: withSuspense(<SignupPage />),
  },
  {
    path: '/app',
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      { index: true, element: withSuspense(<AppOverviewPage />) },
      { path: 'scanner', element: withSuspense(<AppScannerPage />) },
      { path: 'simulator', element: withSuspense(<AppSimulatorPage />) },
      { path: 'soc', element: withSuspense(<AppSocPage />) },
      { path: 'integration', element: withSuspense(<AppIntegrationPage />) },
      { path: 'settings', element: withSuspense(<AppSettingsPage />) },
    ],
  },
]);
