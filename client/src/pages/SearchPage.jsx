import React, { useState } from 'react';
import {
  Search,
  Star,
  MapPin,
  Clock,
  ShoppingBag,
  Sliders
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const CAKE_ITEMS = [
  {
    id: 'item_1',
    name: 'Wild Strawberry & Vanilla Chantilly',
    category: 'Theme Cakes',
    baker: 'Chef Ananya Sharma',
    bakerArea: 'Indiranagar',
    basePrice: 990,
    weightKg: 1.0,
    rating: 4.9,
    leadTimeHours: 24,
    isEggless: true,
    isVegan: false,
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80',
    tags: ['Best Seller', 'Fresh Berries']
  },
  {
    id: 'item_2',
    name: 'Korean Pastel Bento Cake',
    category: 'Bento Cakes',
    baker: 'Kavita Menon',
    bakerArea: 'HSR Layout',
    basePrice: 499,
    weightKg: 0.35,
    rating: 4.95,
    leadTimeHours: 24,
    isEggless: true,
    isVegan: false,
    image: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=600&q=80',
    tags: ['350g Bento', 'Custom Text']
  },
  {
    id: 'item_3',
    name: 'Roasted Pistachio & Kunafa Tier',
    category: 'Theme Cakes',
    baker: 'The Crumb Theory',
    bakerArea: 'Koramangala',
    basePrice: 1350,
    weightKg: 1.5,
    rating: 4.88,
    leadTimeHours: 48,
    isEggless: true,
    isVegan: false,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
    tags: ['Gourmet', 'Gold Leaf']
  },
  {
    id: 'item_4',
    name: 'Dark Cocoa & Date Fudge Cake',
    category: 'Eggless Delights',
    baker: 'Priya Iyer',
    bakerArea: 'Jayanagar',
    basePrice: 980,
    weightKg: 1.0,
    rating: 4.92,
    leadTimeHours: 24,
    isEggless: true,
    isVegan: true,
    image: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=600&q=80',
    tags: ['Sugar-Free', 'Organic Cocoa']
  },
  {
    id: 'item_5',
    name: 'Belgian Dark Truffle & Caramel',
    category: 'Theme Cakes',
    baker: 'Chef Ananya Sharma',
    bakerArea: 'Indiranagar',
    basePrice: 1100,
    weightKg: 1.0,
    rating: 4.95,
    leadTimeHours: 24,
    isEggless: true,
    isVegan: false,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
    tags: ['Callebaut', 'Rich Ganache']
  },
  {
    id: 'item_6',
    name: 'Artisan Cupcake Bouquet (Box of 6)',
    category: 'Cupcakes',
    baker: 'The Crumb Theory',
    bakerArea: 'Koramangala',
    basePrice: 650,
    weightKg: 0.6,
    rating: 4.85,
    leadTimeHours: 24,
    isEggless: false,
    isVegan: false,
    image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=600&q=80',
    tags: ['Box of 6', 'Filled Centers']
  },
  {
    id: 'item_7',
    name: 'Lotus Biscoff Speculoos Cloud',
    category: 'Theme Cakes',
    baker: 'The Crumb Theory',
    bakerArea: 'Koramangala',
    basePrice: 1150,
    weightKg: 1.0,
    rating: 4.91,
    leadTimeHours: 48,
    isEggless: false,
    isVegan: false,
    image: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=600&q=80',
    tags: ['Biscoff', 'Cookie Butter']
  },
  {
    id: 'item_8',
    name: 'Almond Flour Spiced Carrot Cake',
    category: 'Eggless Delights',
    baker: 'Priya Iyer',
    bakerArea: 'Jayanagar',
    basePrice: 1150,
    weightKg: 1.0,
    rating: 4.89,
    leadTimeHours: 24,
    isEggless: true,
    isVegan: true,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
    tags: ['Gluten-Friendly', 'Walnut']
  }
];

export default function SearchPage({ navigate }) {
  const { setActiveItem } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [onlyEggless, setOnlyEggless] = useState(false);
  const [onlyVegan, setOnlyVegan] = useState(false);
  const [leadTimeFilter, setLeadTimeFilter] = useState('all');
  const [minRating, setMinRating] = useState(0);

  const categories = ['All', 'Theme Cakes', 'Bento Cakes', 'Eggless Delights', 'Cupcakes'];

  const filteredCakes = CAKE_ITEMS.filter((item) => {
    if (searchQuery) {
      const match = (item.name + ' ' + item.baker + ' ' + item.category + ' ' + item.tags.join(' ')).toLowerCase();
      if (!match.includes(searchQuery.toLowerCase())) return false;
    }
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (item.basePrice > maxPrice) return false;
    if (onlyEggless && !item.isEggless) return false;
    if (onlyVegan && !item.isVegan) return false;
    if (leadTimeFilter === '24' && item.leadTimeHours > 24) return false;
    if (leadTimeFilter === '48' && item.leadTimeHours > 48) return false;
    if (minRating > 0 && item.rating < minRating) return false;
    return true;
  });

  const buildCartItem = (item) => ({
    title: item.name,
    category: item.category,
    flavor: item.name,
    flavorTier: 'Classic',
    weightKg: item.weightKg,
    guestCount: Math.round(item.weightKg * 10),
    isEggless: item.isEggless,
    isVegan: item.isVegan,
    isSugarFree: false,
    tierCount: 1,
    designComplexity: 'floral-piped',
    themeOrDesign: item.tags.join(', '),
    boardMessage: '',
    referenceImageUrl: item.image,
    bakerName: item.baker,
    bakerId: 'baker_1',
    deliveryDate: new Date(Date.now() + (item.leadTimeHours || 24) * 60 * 60 * 1000).toISOString().split('T')[0],
    deliverySlot: 'Evening (4:00 PM - 8:00 PM)',
    pricingBreakdown: {
      basePrice: item.basePrice,
      flavorSurcharge: 0,
      dietarySurcharge: item.isEggless ? 50 * item.weightKg : 0,
      customDesignCharge: 150,
      deliveryCharge: 60,
      totalAmount: item.basePrice + 150 + 60
    }
  });

  const handleOrderQuick = (item) => {
    setActiveItem(buildCartItem(item));
    navigate('/checkout');
  };

  const handleCustomizeItem = (item) => {
    setActiveItem(buildCartItem(item));
    navigate('/customizer');
  };

  return (
    <div className="space-y-7 pb-12">
      {/* Header & Filter Panel */}
      <div className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-7 rounded-2xl border border-brownie-milkChoco shadow-brownie-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brownie-cream">
              Artisan Cake Catalog
            </h1>
            <p className="text-xs text-brownie-muted mt-1">
              Filter by price, dietary options, lead time, and rating.
            </p>
          </div>

          <button
            onClick={() => navigate('/customizer')}
            className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-brownie-caramel hover:bg-brownie-caramelHover text-brownie-cream font-bold text-xs flex items-center gap-2 shadow-caramel-glow transition-all"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Custom Cake Builder</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-brownie-caramel absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search flavors, bakers, areas, or styles..."
            className="w-full pl-11 pr-14 py-3 rounded-2xl bg-brownie-base border border-brownie-milkChoco text-sm font-medium text-brownie-cream placeholder-brownie-muted/60 focus:outline-none focus:border-brownie-caramel"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-brownie-muted hover:text-brownie-cream"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
                selectedCategory === cat
                  ? 'bg-brownie-caramel text-brownie-cream shadow-caramel-glow'
                  : 'bg-brownie-base text-brownie-muted hover:text-brownie-cream border border-brownie-milkChoco'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-brownie-milkChoco text-xs">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="font-bold text-brownie-muted">Max Price</span>
              <span className="font-black text-brownie-caramel">₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min="400"
              max="2000"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
              className="w-full accent-brownie-caramel cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyEggless(!onlyEggless)}
              className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                onlyEggless
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-brownie-base text-brownie-muted border-brownie-milkChoco hover:text-brownie-cream'
              }`}
            >
              100% Eggless
            </button>

            <button
              type="button"
              onClick={() => setOnlyVegan(!onlyVegan)}
              className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                onlyVegan
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-brownie-base text-brownie-muted border-brownie-milkChoco hover:text-brownie-cream'
              }`}
            >
              Vegan
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold text-brownie-muted shrink-0">Lead:</span>
            <select
              value={leadTimeFilter}
              onChange={(e) => setLeadTimeFilter(e.target.value)}
              className="w-full bg-brownie-base border border-brownie-milkChoco rounded-xl px-2.5 py-2 text-xs font-bold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
            >
              <option value="all">Any Lead Time</option>
              <option value="24">24h Express</option>
              <option value="48">48h Bespoke</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold text-brownie-muted shrink-0">Rating:</span>
            <select
              value={minRating}
              onChange={(e) => setMinRating(parseFloat(e.target.value))}
              className="w-full bg-brownie-base border border-brownie-milkChoco rounded-xl px-2.5 py-2 text-xs font-bold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
            >
              <option value="0">All Ratings</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4.8">4.8+ Stars</option>
              <option value="4.9">4.9+ Stars</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-brownie-muted px-1 font-semibold">
          <span>{filteredCakes.length} artisan cakes</span>
          {(onlyEggless || onlyVegan || leadTimeFilter !== 'all' || minRating > 0 || searchQuery) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setMaxPrice(2000);
                setOnlyEggless(false);
                setOnlyVegan(false);
                setLeadTimeFilter('all');
                setMinRating(0);
              }}
              className="text-brownie-rose hover:underline font-bold"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filteredCakes.length === 0 ? (
          <div className="bg-brownie-card rounded-2xl p-12 text-center border border-brownie-milkChoco space-y-3">
            <Search className="w-8 h-8 text-brownie-caramel mx-auto" />
            <h3 className="font-serif text-xl font-bold text-brownie-cream">No matches found</h3>
            <p className="text-xs text-brownie-muted">Adjust your filters or build a custom cake.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredCakes.map((cake) => (
              <div
                key={cake.id}
                className="bg-brownie-card/85 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-brownie-milkChoco hover:border-brownie-caramel/60 shadow-brownie-card flex flex-col justify-between group transition-all"
              >
                <div>
                  <div className="relative aspect-square rounded-2xl overflow-hidden bg-brownie-base mb-3">
                    <img
                      src={cake.image}
                      alt={cake.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {cake.isEggless && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-brownie-base/90 backdrop-blur-md border border-emerald-500/40 text-emerald-300 font-bold text-[10px]">
                        {cake.isVegan ? 'Vegan' : 'Eggless'}
                      </span>
                    )}

                    <div className="absolute top-2 right-2 flex items-center gap-1 bg-brownie-base/90 backdrop-blur-md border border-brownie-milkChoco px-2 py-0.5 rounded-lg text-[10px] font-bold text-brownie-warmCream">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>{cake.rating}</span>
                    </div>

                    <span className="absolute bottom-2 left-2 bg-brownie-base/90 backdrop-blur-md border border-brownie-milkChoco text-brownie-warmCream text-[10px] font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5 text-brownie-caramel" />
                      {cake.leadTimeHours}h
                    </span>
                  </div>

                  <h3 className="font-serif font-bold text-sm sm:text-base text-brownie-cream line-clamp-2 leading-snug group-hover:text-brownie-caramel transition-colors">
                    {cake.name}
                  </h3>
                  <p className="text-[11px] font-semibold text-brownie-rose mt-1">{cake.baker}</p>
                  <p className="text-[10px] text-brownie-muted flex items-center gap-1 mt-0.5">
                    <MapPin className="w-2.5 h-2.5" />
                    {cake.bakerArea}
                  </p>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {cake.tags.slice(0, 2).map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-brownie-base text-brownie-muted border border-brownie-milkChoco"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-brownie-milkChoco">
                  <div className="flex items-baseline justify-between mb-2.5">
                    <span className="text-[10px] text-brownie-muted uppercase font-bold">{cake.weightKg} kg</span>
                    <span className="text-base sm:text-lg font-black text-brownie-warmCream">₹{cake.basePrice}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => handleCustomizeItem(cake)}
                      className="py-2 px-2 rounded-xl bg-brownie-base hover:border-brownie-caramel border border-brownie-milkChoco text-brownie-cream text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
                    >
                      <Sliders className="w-3 h-3 text-brownie-caramel" />
                      <span>Customize</span>
                    </button>

                    <button
                      onClick={() => handleOrderQuick(cake)}
                      className="py-2 px-2 rounded-xl bg-brownie-caramel hover:bg-brownie-caramelHover text-brownie-cream text-[11px] font-bold flex items-center justify-center gap-1 shadow-caramel-glow transition-all"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>Order</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
