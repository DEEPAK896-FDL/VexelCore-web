import { Outlet } from 'react-router';
import { Footer } from '../components/ui/Footer';
import { Navbar } from '../components/ui/Navbar';
import { ToastContainer } from '../components/ui/ToastContainer';

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-body">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-btn focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}
