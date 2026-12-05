import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Star,
  Clock,
  ArrowRight,
  Search,
  Sliders,
  Award
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const CATEGORIES = [
  {
    id: 'bento',
    name: 'Bento Cakes',
    tagline: '350g Lunchbox Editions',
    priceTag: 'From ₹450',
    image: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'theme',
    name: 'Theme Cakes',
    tagline: 'Floral & Sculpted Tiers',
    priceTag: 'From ₹990',
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'eggless',
    name: 'Eggless Delights',
    tagline: '100% Pure Veg Kitchens',
    priceTag: 'From ₹880',
    image: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'cupcakes',
    name: 'Artisan Cupcakes',
    tagline: 'Gourmet Boxes of 6 & 12',
    priceTag: 'From ₹650',
    image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=500&q=80'
  }
];

export default function HomePage({ navigate }) {
  const [bakers, setBakers] = useState([]);
  const [loadingBakers, setLoadingBakers] = useState(true);
  const [quickQuery, setQuickQuery] = useState('');
  const { setActiveItem } = useCart();

  useEffect(() => {
    fetchBakers();
  }, []);

  const fetchBakers = async (q = '') => {
    try {
      setLoadingBakers(true);
      const url = q
        ? `/api/bakers?lat=12.9716&lng=77.5946&q=${encodeURIComponent(q)}`
        : '/api/bakers?lat=12.9716&lng=77.5946';
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setBakers(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch bakers:', err);
    } finally {
      setLoadingBakers(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchBakers(quickQuery);
  };

  const handleSelectBaker = (baker) => {
    setActiveItem((prev) => ({
      ...prev,
      bakerName: baker.name,
      bakerId: baker._id || baker.id,
      address: baker.address?.area
    }));
    navigate('/customizer');
  };

  return (
    <div className="space-y-12 pb-10">
      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-2xl bg-brownie-card/85 backdrop-blur-md p-6 sm:p-10 lg:p-14 border border-brownie-milkChoco shadow-brownie-card"
      >
        <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-brownie-caramel/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-brownie-rose/10 blur-3xl pointer-events-none" />

        <div className="max-w-3xl mx-auto text-center space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-brownie-base/90 border border-brownie-milkChoco text-brownie-caramel font-bold text-[11px] uppercase tracking-widest">
            <Award className="w-3.5 h-3.5" />
            <span>Certified Home Patisseries</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-[52px] font-bold text-brownie-cream tracking-tight leading-[1.12]">
            Artisan Celebration Cakes, <br />
            <span className="text-brownie-rose italic">Baked Fresh Nearby</span>
          </h1>

          <p className="text-sm text-brownie-muted max-w-xl mx-auto font-medium">
            Discover top-rated neighborhood bakers, customize flavors & eggless options, and track chilled doorstep delivery.
          </p>

          {/* Search & CTA Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-2xl mx-auto bg-brownie-base/90 backdrop-blur-md p-2 rounded-2xl border border-brownie-milkChoco focus-within:border-brownie-caramel flex flex-col sm:flex-row items-center gap-2 transition-all shadow-brownie-card"
          >
            <div className="flex items-center gap-3 w-full px-3 py-1.5">
              <Search className="w-4 h-4 text-brownie-caramel shrink-0" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search nearby bakers, bento cakes, eggless, or vegan..."
                className="w-full bg-transparent text-sm font-medium text-brownie-cream placeholder-brownie-muted/60 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-brownie-caramel hover:bg-brownie-caramelHover text-brownie-cream font-bold text-xs flex items-center justify-center gap-2 shadow-caramel-glow shrink-0 transition-all"
            >
              <span>Find Bakers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/search')}
              className="px-4 py-2 rounded-xl bg-brownie-base/80 hover:border-brownie-caramel border border-brownie-milkChoco text-xs font-bold text-brownie-warmCream transition-all"
            >
              Explore Full Catalog
            </button>
            <button
              type="button"
              onClick={() => navigate('/customizer')}
              className="px-4 py-2 rounded-xl bg-brownie-rose/15 hover:bg-brownie-rose/25 border border-brownie-rose/40 text-xs font-bold text-brownie-rose flex items-center gap-1.5 transition-all"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Custom Cake Builder</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Categories */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold text-brownie-caramel uppercase tracking-widest">Collections</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brownie-cream">Signature Categories</h2>
          </div>
          <button
            onClick={() => navigate('/search')}
            className="text-xs font-bold text-brownie-rose hover:text-brownie-cream flex items-center gap-1 transition-colors"
          >
            <span>View Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {CATEGORIES.map((cat) => (
            <motion.div
              key={cat.id}
              whileHover={{ y: -4 }}
              onClick={() => navigate('/search')}
              className="bg-brownie-card/85 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-brownie-milkChoco hover:border-brownie-caramel/60 cursor-pointer group transition-all shadow-brownie-card"
            >
              <div className="relative w-full aspect-square rounded-2xl overflow-hidden mb-3 bg-brownie-base">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-lg bg-brownie-base/90 backdrop-blur-md border border-brownie-milkChoco text-[10px] font-bold text-brownie-warmCream">
                  {cat.priceTag}
                </span>
              </div>
              <h3 className="font-serif font-bold text-base text-brownie-cream group-hover:text-brownie-caramel transition-colors">
                {cat.name}
              </h3>
              <p className="text-xs text-brownie-muted mt-0.5 line-clamp-1">{cat.tagline}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Nearby Bakers */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brownie-rose uppercase tracking-widest mb-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>Sorted by Proximity</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brownie-cream">Nearby Home Bakers</h2>
          </div>
          {quickQuery && (
            <button
              onClick={() => {
                setQuickQuery('');
                fetchBakers('');
              }}
              className="text-xs font-bold text-brownie-caramel hover:underline"
            >
              Clear search filter
            </button>
          )}
        </div>

        {loadingBakers ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((n) => (
              <div key={n} className="h-52 rounded-2xl bg-brownie-card/60 animate-pulse border border-brownie-milkChoco" />
            ))}
          </div>
        ) : bakers.length === 0 ? (
          <div className="bg-brownie-card rounded-2xl p-10 text-center border border-brownie-milkChoco">
            <p className="text-sm font-bold text-brownie-cream">No matching bakers found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {bakers.map((baker) => (
              <div
                key={baker.id || baker._id}
                className="bg-brownie-card/85 backdrop-blur-md rounded-2xl p-5 border border-brownie-milkChoco hover:border-brownie-caramel/60 shadow-brownie-card flex flex-col justify-between transition-all relative"
              >
                <div className="absolute top-5 right-5 flex items-center gap-1 px-2.5 py-1 rounded-xl bg-brownie-rose/15 border border-brownie-rose/40 text-brownie-rose font-bold text-[11px]">
                  <MapPin className="w-3 h-3" />
                  <span>{baker.distanceKm} km</span>
                </div>

                <div>
                  <div className="flex items-start gap-3.5 mb-3.5">
                    <img
                      src={baker.avatar}
                      alt={baker.name}
                      className="w-14 h-14 rounded-2xl object-cover border border-brownie-milkChocoLight shrink-0"
                    />
                    <div className="pr-16">
                      <h3 className="font-serif text-lg font-bold text-brownie-cream leading-snug">{baker.name}</h3>
                      <p className="text-xs font-bold text-brownie-caramel">{baker.brandName}</p>
                      <p className="text-[11px] text-brownie-muted mt-0.5">{baker.address?.area}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mb-3 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-bold text-brownie-warmCream bg-brownie-base px-2.5 py-1 rounded-xl border border-brownie-milkChoco">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {baker.rating} ({baker.reviewCount})
                    </span>

                    <span className="inline-flex items-center gap-1 font-semibold text-brownie-muted bg-brownie-base px-2.5 py-1 rounded-xl border border-brownie-milkChoco">
                      <Clock className="w-3 h-3 text-brownie-caramel" />
                      {baker.leadTimeHours}h Notice
                    </span>

                    {baker.isPureEgglessKitchen && (
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-bold">
                        100% Eggless
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {baker.specialties?.slice(0, 3).map((tag, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-medium px-2.5 py-0.5 rounded-lg bg-brownie-base/80 text-brownie-muted border border-brownie-milkChoco"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3.5 border-t border-brownie-milkChoco flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-brownie-cream">
                      From ₹{baker.pricing?.basePerKg || 850}/kg
                    </span>
                    <span className="text-[11px] text-brownie-muted">
                      • {baker.dailyCapacity} slots/day
                    </span>
                  </div>

                  <button
                    onClick={() => handleSelectBaker(baker)}
                    className="px-4 py-2 rounded-xl bg-brownie-caramel hover:bg-brownie-caramelHover text-brownie-cream font-bold text-xs flex items-center gap-1.5 shadow-caramel-glow transition-all"
                  >
                    <span>Customize</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
