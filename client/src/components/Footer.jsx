import React from 'react';
import { Cake, ShieldAlert, CheckCircle2, MapPin, Lock } from 'lucide-react';

export default function Footer({ navigate }) {
  return (
    <footer className="relative z-10 bg-brownie-card/70 backdrop-blur-md border-t border-brownie-milkChoco pt-12 pb-10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-10 border-b border-brownie-milkChoco">
          <div className="flex items-center gap-3.5 bg-brownie-base/80 p-4 rounded-2xl border border-brownie-milkChoco">
            <div className="w-10 h-10 rounded-xl bg-brownie-caramel/15 border border-brownie-caramel/35 flex items-center justify-center text-brownie-caramel shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-brownie-cream text-sm">Certified Home Kitchens</h4>
              <p className="text-xs text-brownie-muted">100% eggless stations & verified daily capacity.</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 bg-brownie-base/80 p-4 rounded-2xl border border-brownie-milkChoco">
            <div className="w-10 h-10 rounded-xl bg-brownie-rose/15 border border-brownie-rose/35 flex items-center justify-center text-brownie-rose shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-brownie-cream text-sm">UPI & COD Verified</h4>
              <p className="text-xs text-brownie-muted">Instant UPI settlement or Cash on Delivery.</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 bg-brownie-base/80 p-4 rounded-2xl border border-brownie-milkChoco">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-brownie-cream text-sm">Zero-Cancellation Lock</h4>
              <p className="text-xs text-brownie-muted">Scratch-baked to order; locked at confirmation.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 py-8">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-7 h-7 rounded-xl bg-brownie-caramel flex items-center justify-center text-brownie-cream">
                <Cake className="w-4 h-4" />
              </div>
              <span className="font-serif text-lg font-bold text-brownie-cream">BakerNest</span>
            </div>
            <p className="text-xs text-brownie-muted leading-relaxed mb-3">
              Curated neighborhood home bakeries crafting bespoke celebration cakes.
            </p>
            <div className="flex items-center gap-1.5 text-xs text-brownie-muted">
              <MapPin className="w-3.5 h-3.5 text-brownie-caramel" />
              <span>Bangalore, India</span>
            </div>
          </div>

          <div>
            <h5 className="font-bold text-xs text-brownie-cream mb-3 uppercase tracking-wider">Marketplace</h5>
            <ul className="space-y-2 text-xs font-medium text-brownie-muted">
              <li><button onClick={() => navigate('/')} className="hover:text-brownie-caramel transition-colors">Discover Bakers</button></li>
              <li><button onClick={() => navigate('/search')} className="hover:text-brownie-caramel transition-colors">Cake Catalog</button></li>
              <li><button onClick={() => navigate('/customizer')} className="hover:text-brownie-caramel transition-colors">Cake Customizer</button></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-xs text-brownie-cream mb-3 uppercase tracking-wider">Account</h5>
            <ul className="space-y-2 text-xs font-medium text-brownie-muted">
              <li><button onClick={() => navigate('/profile')} className="hover:text-brownie-caramel transition-colors">My Orders & Tracker</button></li>
              <li><button onClick={() => navigate('/checkout')} className="hover:text-brownie-caramel transition-colors">Cart & Checkout</button></li>
              <li><button onClick={() => navigate('/login')} className="hover:text-brownie-caramel transition-colors">Sign In / Register</button></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-xs text-brownie-cream mb-3 uppercase tracking-wider">Kitchen Policy</h5>
            <div className="p-3.5 bg-brownie-base/80 rounded-2xl border border-brownie-milkChoco text-[11px] text-brownie-muted leading-relaxed">
              <strong className="text-brownie-cream">Non-Cancellable:</strong> Confirmed custom bakes lock{' '}
              <code className="bg-brownie-card px-1.5 py-0.5 rounded text-brownie-caramel font-semibold">
                cancellationAllowed = false
              </code>.
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-brownie-milkChoco flex flex-col sm:flex-row items-center justify-between text-xs text-brownie-muted gap-3">
          <p>© {new Date().getFullYear()} BakerNest. Artisan Home Bakery Marketplace.</p>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-brownie-base border border-brownie-milkChoco text-[10px] font-bold text-brownie-warmCream">
              Instant UPI
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-brownie-base border border-brownie-milkChoco text-[10px] font-bold text-brownie-warmCream">
              Cash on Delivery
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
