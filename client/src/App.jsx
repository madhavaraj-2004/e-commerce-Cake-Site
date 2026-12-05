import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { ShieldAlert, X } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import CustomizerPage from './pages/CustomizerPage';
import CheckoutPage from './pages/CheckoutPage';
import ProfileTrackerPage from './pages/ProfileTrackerPage';
import AdminPage from './pages/AdminPage';
import AuthPage from './pages/AuthPage';

function AppShell() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname || '/');
  const [unauthorizedAlert, setUnauthorizedAlert] = useState('');
  const { isAdmin } = useAuth();

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Route guard for /admin: non-admin users redirected to / with unauthorized alert
  useEffect(() => {
    if (currentPath === '/admin' && !isAdmin) {
      window.history.replaceState({}, '', '/');
      setCurrentPath('/');
      setUnauthorizedAlert('Unauthorized access: Admin privileges are required to open the Admin Portal.');
    }
  }, [currentPath, isAdmin]);

  const navigate = (path) => {
    const cleanPath = path.split('?')[0];
    if (cleanPath === '/admin' && !isAdmin) {
      window.history.pushState({}, '', '/');
      setCurrentPath('/');
      setUnauthorizedAlert('Unauthorized access: Please sign in with an Admin account to access the Admin Portal.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (path !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', path);
      setCurrentPath(cleanPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (currentPath) {
      case '/':
        return <HomePage navigate={navigate} />;
      case '/search':
        return <SearchPage navigate={navigate} />;
      case '/customizer':
        return <CustomizerPage navigate={navigate} />;
      case '/checkout':
        return <CheckoutPage navigate={navigate} />;
      case '/profile':
        return <ProfileTrackerPage navigate={navigate} />;
      case '/login':
      case '/auth':
        return <AuthPage navigate={navigate} initialMode="login" />;
      case '/signup':
        return <AuthPage navigate={navigate} initialMode="signup" />;
      case '/admin':
        return isAdmin ? <AdminPage navigate={navigate} /> : <HomePage navigate={navigate} />;
      default:
        return <HomePage navigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brownie-base text-brownie-cream relative selection:bg-brownie-caramel selection:text-brownie-cream">
      {/* Subtle warm ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] rounded-full bg-brownie-caramel/[0.06] blur-[140px]" />
        <div className="absolute bottom-0 right-1/5 w-[420px] h-[420px] rounded-full bg-brownie-rose/[0.05] blur-[130px]" />
      </div>

      <Navbar currentPath={currentPath} navigate={navigate} />

      {unauthorizedAlert && (
        <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-3.5 rounded-2xl bg-red-950/75 backdrop-blur-md border border-red-500/40 text-red-200 text-xs font-bold flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
              <span>{unauthorizedAlert}</span>
            </div>
            <button
              onClick={() => setUnauthorizedAlert('')}
              className="text-red-300 hover:text-white"
              aria-label="Dismiss alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="relative z-10 flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-7">
        {renderPage()}
      </main>

      <Footer navigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
