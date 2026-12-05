import React, { useState } from 'react';
import {
  Cake,
  Compass,
  Package,
  ShoppingBag,
  ShieldCheck,
  User,
  LogIn,
  LogOut,
  Download,
  Menu,
  X
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ currentPath, navigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isInstallable, triggerPWAInstall, activeItem } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  // Dynamic role-based navigation links (zero AI links, zero redundant links)
  const navLinks = [
    { path: '/', label: 'Discover', icon: Compass },
    { path: '/search', label: 'Catalog', icon: Cake },
    { path: '/profile', label: 'My Orders', icon: Package }
  ];

  if (isAdmin) {
    navLinks.push({ path: '/admin', label: 'Admin Portal', icon: ShieldCheck, isAdminLink: true });
  }

  const handleNav = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-brownie-base/85 backdrop-blur-md border-b border-brownie-milkChoco">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-3 group text-left"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brownie-caramel to-brownie-rose flex items-center justify-center text-brownie-cream shadow-caramel-glow group-hover:scale-105 transition-transform">
              <Cake className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif text-xl font-bold tracking-tight text-brownie-cream">
                Baker<span className="text-brownie-caramel">Nest</span>
              </span>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-brownie-muted uppercase">
                Artisan Patisserie
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-brownie-card/85 backdrop-blur-md p-1 rounded-2xl border border-brownie-milkChoco">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = currentPath === link.path;
              return (
                <button
                  key={link.path}
                  onClick={() => handleNav(link.path)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold text-xs transition-all ${
                    isActive
                      ? link.isAdminLink
                        ? 'bg-brownie-rose text-brownie-cream shadow-rose-glow'
                        : 'bg-brownie-caramel text-brownie-cream shadow-caramel-glow'
                      : link.isAdminLink
                      ? 'text-brownie-rose hover:bg-brownie-milkChoco/50'
                      : 'text-brownie-muted hover:text-brownie-cream hover:bg-brownie-milkChoco/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Cart/Checkout + Login/Profile */}
          <div className="flex items-center gap-2">
            {isInstallable && (
              <button
                onClick={triggerPWAInstall}
                className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-brownie-card text-brownie-warmCream border border-brownie-milkChoco hover:border-brownie-caramel transition-all"
                title="Install PWA"
              >
                <Download className="w-3.5 h-3.5 text-brownie-caramel" />
                <span>App</span>
              </button>
            )}

            <button
              onClick={() => handleNav('/checkout')}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brownie-caramel hover:bg-brownie-caramelHover text-brownie-cream font-bold text-xs shadow-caramel-glow transition-all"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Checkout</span>
              {activeItem && (
                <span className="bg-brownie-base/85 text-brownie-cream text-[11px] px-2 py-0.5 rounded-lg font-extrabold border border-brownie-milkChocoLight">
                  ₹{activeItem.pricingBreakdown?.totalAmount || 1950}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  onClick={() => handleNav('/profile')}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-brownie-card hover:border-brownie-caramel border border-brownie-milkChoco text-xs font-bold text-brownie-cream transition-all"
                >
                  <User className="w-3.5 h-3.5 text-brownie-rose" />
                  <span className="max-w-[90px] truncate">{user?.name?.split(' ')[0]}</span>
                  {isAdmin && (
                    <span className="px-1.5 py-0.5 rounded bg-brownie-rose/20 text-brownie-rose text-[9px] font-black uppercase">
                      Admin
                    </span>
                  )}
                </button>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 rounded-xl bg-brownie-card hover:border-red-400/50 border border-brownie-milkChoco text-brownie-muted hover:text-brownie-cream transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNav('/login')}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brownie-card hover:border-brownie-caramel border border-brownie-milkChoco text-xs font-bold text-brownie-cream transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-brownie-caramel" />
                <span>Sign In</span>
              </button>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-brownie-card border border-brownie-milkChoco text-brownie-cream"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-brownie-milkChoco bg-brownie-base/95 backdrop-blur-md px-4 pt-3 pb-5 space-y-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentPath === link.path;
            return (
              <button
                key={link.path}
                onClick={() => handleNav(link.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                  isActive
                    ? 'bg-brownie-caramel text-brownie-cream shadow-caramel-glow'
                    : 'bg-brownie-card text-brownie-muted hover:text-brownie-cream border border-brownie-milkChoco'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </button>
            );
          })}

          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-brownie-card border border-brownie-milkChoco text-sm font-bold text-brownie-cream"
            >
              <span>Signed in as {user?.name}</span>
              <span className="text-xs text-brownie-rose">Sign Out</span>
            </button>
          ) : (
            <button
              onClick={() => handleNav('/login')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-brownie-card border border-brownie-milkChoco text-sm font-bold text-brownie-cream"
            >
              <LogIn className="w-4 h-4 text-brownie-caramel" />
              <span>User Login / Sign Up</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
