import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  Cake
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ navigate, initialMode = 'login' }) {
  const { login, signup, googleLogin, authLoading } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [showGooglePicker, setShowGooglePicker] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const res = await login(form.email, form.password);
      if (res.success) {
        navigate(res.user.role === 'Admin' ? '/admin' : '/');
      } else {
        setError(res.message);
      }
    } else {
      if (!form.name.trim()) {
        setError('Full name is required.');
        return;
      }
      const res = await signup(form);
      if (res.success) {
        navigate('/');
      } else {
        setError(res.message);
      }
    }
  };

  const handleGoogleContinue = async (preset) => {
    setError('');
    const payload = preset || {
      email: googleEmail.trim(),
      name: googleName.trim() || googleEmail.split('@')[0],
      googleId: `google_oauth_${Date.now()}`
    };

    if (!payload.email) {
      setError('Enter your Google email address.');
      return;
    }

    const res = await googleLogin(payload);
    setShowGooglePicker(false);
    if (res.success) {
      navigate(res.user.role === 'Admin' ? '/admin' : '/');
    } else {
      setError(res.message);
    }
  };

  const fillDemoAccount = async (email, password) => {
    setError('');
    setMode('login');
    setForm((prev) => ({ ...prev, email, password }));
    const res = await login(email, password);
    if (res.success) {
      navigate(res.user.role === 'Admin' ? '/admin' : '/');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="max-w-md mx-auto py-6 pb-16">
      <div className="bg-brownie-card/85 backdrop-blur-md rounded-2xl border border-brownie-milkChoco shadow-brownie-card p-6 sm:p-8 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brownie-caramel to-brownie-rose mx-auto flex items-center justify-center text-brownie-cream shadow-caramel-glow">
            <Cake className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-brownie-cream">
            {mode === 'login' ? 'Welcome Back to BakerNest' : 'Create Your BakerNest Account'}
          </h1>
          <p className="text-xs text-brownie-muted">
            {mode === 'login'
              ? 'Sign in to track orders and manage deliveries.'
              : 'Join for fresh artisan cakes delivered from neighborhood kitchens.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 bg-brownie-base p-1 rounded-2xl border border-brownie-milkChoco">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-brownie-caramel text-brownie-cream shadow-caramel-glow'
                : 'text-brownie-muted hover:text-brownie-cream'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              mode === 'signup'
                ? 'bg-brownie-caramel text-brownie-cream shadow-caramel-glow'
                : 'text-brownie-muted hover:text-brownie-cream'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Continue with Google */}
        <button
          type="button"
          onClick={() => setShowGooglePicker(true)}
          disabled={authLoading}
          className="w-full py-3 px-4 rounded-xl bg-brownie-warmCream hover:bg-white text-brownie-base font-bold text-xs flex items-center justify-center gap-2.5 transition-all shadow-sm"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-brownie-milkChoco w-full" />
          <span className="bg-brownie-card px-3 text-[10px] font-bold uppercase tracking-widest text-brownie-muted shrink-0">
            Or with Email
          </span>
          <div className="border-t border-brownie-milkChoco w-full" />
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block font-bold text-brownie-muted mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-brownie-caramel absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Rhea Sen"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco text-brownie-cream placeholder-brownie-muted/50 font-semibold focus:outline-none focus:border-brownie-caramel"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-brownie-muted mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-brownie-caramel absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco text-brownie-cream placeholder-brownie-muted/50 font-semibold focus:outline-none focus:border-brownie-caramel"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block font-bold text-brownie-muted mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-brownie-caramel absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco text-brownie-cream placeholder-brownie-muted/50 font-semibold focus:outline-none focus:border-brownie-caramel"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-brownie-muted mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-brownie-caramel absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                name="password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco text-brownie-cream placeholder-brownie-muted/50 font-semibold focus:outline-none focus:border-brownie-caramel"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-3 rounded-xl bg-brownie-caramel hover:bg-brownie-caramelHover disabled:opacity-50 text-brownie-cream font-bold text-xs flex items-center justify-center gap-2 shadow-caramel-glow transition-all mt-2"
          >
            <span>{authLoading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="pt-4 border-t border-brownie-milkChoco space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-brownie-muted block text-center">
            Quick Demo Accounts
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemoAccount('rhea.sen@gmail.com', 'Baker@123')}
              className="py-2 px-3 rounded-xl bg-brownie-base hover:border-brownie-caramel/60 border border-brownie-milkChoco text-[11px] font-bold text-brownie-cream transition-all"
            >
              Customer Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('admin@bakernest.in', 'Admin@123')}
              className="py-2 px-3 rounded-xl bg-brownie-base hover:border-brownie-rose/60 border border-brownie-milkChoco text-[11px] font-bold text-brownie-rose flex items-center justify-center gap-1 transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Google OAuth Account Modal */}
      {showGooglePicker && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brownie-card rounded-2xl max-w-sm w-full p-6 space-y-4 border border-brownie-milkChoco shadow-brownie-card">
            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold text-brownie-cream">Sign in with Google</h3>
              <p className="text-xs text-brownie-muted">
                Select a Google profile or enter your Google email to continue.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() =>
                  handleGoogleContinue({
                    email: 'aditya.nair@outlook.com',
                    name: 'Aditya Nair',
                    googleId: 'google-oauth-aditya-9921'
                  })
                }
                className="w-full p-3 rounded-xl bg-brownie-base hover:border-brownie-caramel border border-brownie-milkChoco text-left flex items-center gap-3 transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-brownie-caramel text-brownie-cream font-bold text-xs flex items-center justify-center">
                  AN
                </div>
                <div>
                  <p className="text-xs font-bold text-brownie-cream">Aditya Nair</p>
                  <p className="text-[11px] text-brownie-muted">aditya.nair@outlook.com</p>
                </div>
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t border-brownie-milkChoco text-xs">
              <input
                type="text"
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3 py-2 rounded-xl bg-brownie-base border border-brownie-milkChoco text-brownie-cream focus:outline-none focus:border-brownie-caramel"
              />
              <input
                type="email"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full px-3 py-2 rounded-xl bg-brownie-base border border-brownie-milkChoco text-brownie-cream focus:outline-none focus:border-brownie-caramel"
              />
              <button
                type="button"
                onClick={() => handleGoogleContinue(null)}
                className="w-full py-2.5 rounded-xl bg-brownie-warmCream text-brownie-base font-bold text-xs"
              >
                Continue as Google User
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowGooglePicker(false)}
              className="w-full py-1.5 text-xs font-bold text-brownie-muted hover:text-brownie-cream"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
