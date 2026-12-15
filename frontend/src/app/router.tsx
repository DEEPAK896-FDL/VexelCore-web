/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router';
import { Layout } from './Layout';

const HomePage = lazy(() => import('../pages/HomePage'));
const LiveDemoPage = lazy(() => import('../pages/LiveDemoPage'));
const AttackSimulatorPage = lazy(() => import('../pages/AttackSimulatorPage'));
const SocConsolePage = lazy(() => import('../pages/SocConsolePage'));
const SdkPage = lazy(() => import('../pages/SdkPage'));
const TrustPage = lazy(() => import('../pages/TrustPage'));
const EvidencePage = lazy(() => import('../pages/EvidencePage'));
const RoiPage = lazy(() => import('../pages/RoiPage'));
const PilotPage = lazy(() => import('../pages/PilotPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

function RouteFallback() {
  return (
    <div className="mx-auto max-w-content px-4 py-16 text-sm text-muted sm:px-6">
      Loading view…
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
      { path: 'live-demo', element: withSuspense(<LiveDemoPage />) },
      { path: 'attack-simulator', element: withSuspense(<AttackSimulatorPage />) },
      { path: 'soc-console', element: withSuspense(<SocConsolePage />) },
      { path: 'sdk', element: withSuspense(<SdkPage />) },
      { path: 'trust', element: withSuspense(<TrustPage />) },
      { path: 'evidence', element: withSuspense(<EvidencePage />) },
      { path: 'roi', element: withSuspense(<RoiPage />) },
      { path: 'pilot', element: withSuspense(<PilotPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
]);
