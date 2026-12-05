import React, { useState } from 'react';
import {
  Sliders,
  Check,
  Upload,
  ShoppingBag,
  ShieldCheck,
  Scale,
  ArrowLeft
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const FLAVORS = [
  {
    id: 'f1',
    name: 'Belgian Dark Truffle Ganache',
    tier: 'Classic',
    surchargePerKg: 0,
    desc: '55% Callebaut dark ganache & moist cocoa sponge.',
    color: '#3D2314'
  },
  {
    id: 'f2',
    name: 'Wild Strawberry & Vanilla Chantilly',
    tier: 'Exotic',
    surchargePerKg: 150,
    desc: 'Fresh strawberry compote with Madagascar vanilla cream.',
    color: '#E86A8D'
  },
  {
    id: 'f3',
    name: 'Roasted Pistachio & Kunafa Crisp',
    tier: 'Gourmet',
    surchargePerKg: 250,
    desc: 'Iranian pistachio praline & toasted kunafa crunch.',
    color: '#6E8B68'
  },
  {
    id: 'f4',
    name: 'Lotus Biscoff Speculoos Cloud',
    tier: 'Exotic',
    surchargePerKg: 150,
    desc: 'Caramelized cookie butter cream & crunchy crumb.',
    color: '#D96B43'
  },
  {
    id: 'f5',
    name: 'Velvet Crimson & Cream Cheese',
    tier: 'Classic',
    surchargePerKg: 0,
    desc: 'Buttermilk red velvet with citrus cream cheese frosting.',
    color: '#9E2A2B'
  }
];

const WEIGHT_OPTIONS = [
  { weightKg: 0.35, label: '350g Bento', guests: '1–2 Pax', tiers: 1 },
  { weightKg: 0.5, label: '0.5 kg', guests: '4–5 Pax', tiers: 1 },
  { weightKg: 1.0, label: '1.0 kg', guests: '8–10 Pax', tiers: 1 },
  { weightKg: 1.5, label: '1.5 kg', guests: '12–15 Pax', tiers: 1 },
  { weightKg: 2.0, label: '2.0 kg • 2-Tier', guests: '18–22 Pax', tiers: 2 },
  { weightKg: 3.0, label: '3.0 kg • 2-Tier', guests: '28–32 Pax', tiers: 2 },
  { weightKg: 4.0, label: '4.0 kg • 3-Tier', guests: '40–50 Pax', tiers: 3 }
];

const STYLE_PRESETS = [
  {
    id: 's1',
    name: 'Buttercream Florals',
    complexity: 'floral-piped',
    charge: 250,
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 's2',
    name: 'Palette Knife Texture',
    complexity: 'textured-palette-knife',
    charge: 380,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 's3',
    name: 'Minimalist Vintage',
    complexity: 'minimalist',
    charge: 100,
    image: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 's4',
    name: '3D Sculpted Art',
    complexity: 'fondant-sculpted-3d',
    charge: 650,
    image: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=500&q=80'
  }
];

export default function CustomizerPage({ navigate }) {
  const { activeItem, setActiveItem } = useCart();

  const [selectedFlavor, setSelectedFlavor] = useState(
    FLAVORS.find((f) => f.name === activeItem?.flavor) || FLAVORS[0]
  );
  const [selectedWeight, setSelectedWeight] = useState(
    WEIGHT_OPTIONS.find((w) => w.weightKg === activeItem?.weightKg) || WEIGHT_OPTIONS[3]
  );
  const [isEggless, setIsEggless] = useState(activeItem?.isEggless ?? true);
  const [isVegan, setIsVegan] = useState(activeItem?.isVegan ?? false);
  const [isSugarFree, setIsSugarFree] = useState(activeItem?.isSugarFree ?? false);
  const [boardMessage, setBoardMessage] = useState(activeItem?.boardMessage || 'Happy Birthday!');
  const [selectedStyle, setSelectedStyle] = useState(STYLE_PRESETS[0]);
  const [referenceImageUrl, setReferenceImageUrl] = useState(activeItem?.referenceImageUrl || '');
  const [uploadedFileName, setUploadedFileName] = useState('');

  const baseRatePerKg = 850;
  const basePrice = Math.round(baseRatePerKg * selectedWeight.weightKg);
  const flavorSurcharge = Math.round(selectedFlavor.surchargePerKg * selectedWeight.weightKg);

  let dietarySurchargePerKg = 0;
  if (isVegan) dietarySurchargePerKg += 80;
  else if (isEggless) dietarySurchargePerKg += 50;
  if (isSugarFree) dietarySurchargePerKg += 70;

  const totalDietarySurcharge = Math.round(dietarySurchargePerKg * selectedWeight.weightKg);
  const customDesignCharge = selectedStyle.charge;
  const deliveryCharge = 65;
  const totalAmount = basePrice + flavorSurcharge + totalDietarySurcharge + customDesignCharge + deliveryCharge;

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFileName(file.name);
      setReferenceImageUrl(URL.createObjectURL(file));
    }
  };

  const handleProceedToCheckout = () => {
    setActiveItem({
      title: `${selectedWeight.weightKg}kg ${selectedFlavor.name}`,
      category: selectedWeight.weightKg <= 0.5 ? 'Bento Cakes' : (selectedWeight.tiers > 1 ? 'Custom Tiered' : 'Theme Cakes'),
      flavor: selectedFlavor.name,
      flavorTier: selectedFlavor.tier,
      weightKg: selectedWeight.weightKg,
      guestCount: parseInt(selectedWeight.guests, 10) || 12,
      isEggless: isEggless || isVegan,
      isVegan,
      isSugarFree,
      tierCount: selectedWeight.tiers,
      designComplexity: selectedStyle.complexity,
      themeOrDesign: selectedStyle.name,
      boardMessage: boardMessage.trim(),
      referenceImageUrl: referenceImageUrl || selectedStyle.image,
      bakerName: activeItem?.bakerName || 'Chef Ananya Sharma',
      bakerId: activeItem?.bakerId || 'baker_1',
      deliveryDate: activeItem?.deliveryDate || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      deliverySlot: activeItem?.deliverySlot || 'Evening (4:00 PM - 8:00 PM)',
      pricingBreakdown: {
        basePrice,
        flavorSurcharge,
        dietarySurcharge: totalDietarySurcharge,
        customDesignCharge,
        deliveryCharge,
        totalAmount
      }
    });
    navigate('/checkout');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-7 pb-20">
      {/* Header */}
      <div className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-7 rounded-2xl border border-brownie-milkChoco shadow-brownie-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brownie-caramel uppercase tracking-widest mb-1">
            <Sliders className="w-3.5 h-3.5" />
            Custom Cake Builder
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brownie-cream">
            Design Your Celebration Cake
          </h1>
          <p className="text-xs text-brownie-muted mt-0.5">
            Select flavor, weight, dietary certification, inscription & finish.
          </p>
        </div>

        <button
          onClick={() => navigate('/search')}
          className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-brownie-base hover:border-brownie-caramel border border-brownie-milkChoco text-xs font-bold text-brownie-cream flex items-center gap-1.5 transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-brownie-caramel" />
          <span>Back to Catalog</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Flavor */}
          <section className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-brownie-milkChoco space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-xl bg-brownie-caramel text-brownie-cream font-black text-xs flex items-center justify-center">
                  1
                </span>
                <h2 className="font-serif text-lg font-bold text-brownie-cream">Base Flavor</h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg bg-brownie-base border border-brownie-milkChoco text-[11px] font-bold text-brownie-rose">
                {selectedFlavor.tier} Tier
              </span>
            </div>

            <div className="space-y-2">
              {FLAVORS.map((f) => (
                <div
                  key={f.id}
                  onClick={() => setSelectedFlavor(f)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                    selectedFlavor.id === f.id
                      ? 'border-brownie-caramel bg-brownie-caramel/10'
                      : 'border-brownie-milkChoco bg-brownie-base/75 hover:border-brownie-caramel/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/20"
                      style={{ backgroundColor: f.color }}
                    />
                    <div>
                      <h4 className="font-bold text-sm text-brownie-cream">{f.name}</h4>
                      <p className="text-xs text-brownie-muted">{f.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-brownie-warmCream">
                      {f.surchargePerKg > 0 ? `+₹${f.surchargePerKg}/kg` : 'Base'}
                    </span>
                    {selectedFlavor.id === f.id && <Check className="w-4 h-4 text-brownie-caramel" />}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Step 2: Weight */}
          <section className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-brownie-milkChoco space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-xl bg-brownie-caramel text-brownie-cream font-black text-xs flex items-center justify-center">
                  2
                </span>
                <h2 className="font-serif text-lg font-bold text-brownie-cream">Weight & Servings</h2>
              </div>
              <span className="flex items-center gap-1 text-[11px] text-brownie-muted font-semibold">
                <Scale className="w-3.5 h-3.5 text-brownie-caramel" />
                ~100g/guest
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {WEIGHT_OPTIONS.map((w) => (
                <button
                  key={w.weightKg}
                  type="button"
                  onClick={() => setSelectedWeight(w)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    selectedWeight.weightKg === w.weightKg
                      ? 'border-brownie-caramel bg-brownie-caramel/10'
                      : 'border-brownie-milkChoco bg-brownie-base/75 hover:border-brownie-caramel/50'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-brownie-cream">{w.label}</span>
                    {selectedWeight.weightKg === w.weightKg && <Check className="w-3.5 h-3.5 text-brownie-caramel" />}
                  </div>
                  <span className="text-[11px] font-semibold text-brownie-rose block mt-0.5">{w.guests}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Step 3: Dietary */}
          <section className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-brownie-milkChoco space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-xl bg-brownie-caramel text-brownie-cream font-black text-xs flex items-center justify-center">
                  3
                </span>
                <h2 className="font-serif text-lg font-bold text-brownie-cream">Dietary Options</h2>
              </div>
              <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-[10px]">
                Certified Station
              </span>
            </div>

            {[
              {
                label: '100% Eggless Pure',
                sub: 'Condensed milk & organic yogurt (+₹50/kg)',
                checked: isEggless || isVegan,
                cost: Math.round(50 * selectedWeight.weightKg),
                toggle: () => setIsEggless(!isEggless)
              },
              {
                label: '100% Plant-Based / Vegan',
                sub: 'Almond milk & coconut cream (+₹80/kg)',
                checked: isVegan,
                cost: Math.round(80 * selectedWeight.weightKg),
                toggle: () => setIsVegan(!isVegan)
              },
              {
                label: 'Refined Sugar-Free',
                sub: 'Monk fruit / natural jaggery (+₹70/kg)',
                checked: isSugarFree,
                cost: Math.round(70 * selectedWeight.weightKg),
                toggle: () => setIsSugarFree(!isSugarFree)
              }
            ].map((opt, idx) => (
              <div
                key={idx}
                onClick={opt.toggle}
                className={`p-3.5 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                  opt.checked
                    ? 'border-brownie-caramel bg-brownie-caramel/10'
                    : 'border-brownie-milkChoco bg-brownie-base/75 hover:border-brownie-caramel/50'
                }`}
              >
                <div>
                  <span className="text-sm font-bold text-brownie-cream block">{opt.label}</span>
                  <span className="text-xs text-brownie-muted">{opt.sub}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-bold text-brownie-warmCream">+₹{opt.cost}</span>
                  <input type="checkbox" checked={opt.checked} readOnly className="w-4 h-4 accent-brownie-caramel cursor-pointer" />
                </div>
              </div>
            ))}
          </section>

          {/* Step 4: Board Message */}
          <section className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-brownie-milkChoco space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-xl bg-brownie-caramel text-brownie-cream font-black text-xs flex items-center justify-center">
                  4
                </span>
                <h2 className="font-serif text-lg font-bold text-brownie-cream">Board Inscription</h2>
              </div>
              <span className="text-[11px] text-brownie-muted">{boardMessage.length}/45</span>
            </div>

            <input
              type="text"
              maxLength={45}
              value={boardMessage}
              onChange={(e) => setBoardMessage(e.target.value)}
              placeholder="e.g. Happy 25th Anniversary!"
              className="w-full px-4 py-3 rounded-xl bg-brownie-base border border-brownie-milkChoco text-sm font-medium text-brownie-cream placeholder-brownie-muted/60 focus:outline-none focus:border-brownie-caramel"
            />
          </section>

          {/* Step 5: Style & Reference */}
          <section className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-brownie-milkChoco space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-brownie-caramel text-brownie-cream font-black text-xs flex items-center justify-center">
                5
              </span>
              <h2 className="font-serif text-lg font-bold text-brownie-cream">Finish & Reference Photo</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STYLE_PRESETS.map((style) => (
                <div
                  key={style.id}
                  onClick={() => setSelectedStyle(style)}
                  className={`rounded-2xl border overflow-hidden cursor-pointer transition-all ${
                    selectedStyle.id === style.id
                      ? 'border-brownie-caramel ring-2 ring-brownie-caramel/30'
                      : 'border-brownie-milkChoco hover:border-brownie-caramel/50'
                  }`}
                >
                  <div className="aspect-square bg-brownie-base overflow-hidden">
                    <img src={style.image} alt={style.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-2.5 bg-brownie-base text-xs">
                    <h5 className="font-bold text-brownie-cream line-clamp-1">{style.name}</h5>
                    <span className="text-[11px] font-bold text-brownie-rose">+₹{style.charge}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-brownie-base hover:border-brownie-caramel border border-brownie-milkChoco text-xs font-bold text-brownie-cream flex items-center gap-2 transition-all">
                <Upload className="w-3.5 h-3.5 text-brownie-caramel" />
                <span>Upload Reference Image</span>
                <input type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
              </label>
              {uploadedFileName && (
                <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-xl">
                  {uploadedFileName}
                </span>
              )}
            </div>
          </section>
        </div>

        {/* Right Sticky Pricing */}
        <div>
          <div className="bg-brownie-card/90 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-brownie-milkChoco shadow-brownie-card space-y-4 sticky top-24">
            <h3 className="font-serif text-lg font-bold text-brownie-cream">Live Preview</h3>

            <div className="relative aspect-square rounded-2xl bg-brownie-base border border-brownie-milkChoco flex flex-col items-center justify-center p-5 text-center overflow-hidden">
              <img
                src={referenceImageUrl || selectedStyle.image}
                alt="Cake Preview"
                className="w-32 h-32 rounded-full object-cover border-2 border-brownie-caramel/60 shadow-caramel-glow mb-3"
              />
              <span className="text-[11px] font-bold text-brownie-rose uppercase tracking-wider">
                {selectedWeight.weightKg} kg • {selectedWeight.tiers} Tier
              </span>
              <h4 className="font-serif font-bold text-sm text-brownie-cream mt-0.5 px-2">
                {selectedFlavor.name}
              </h4>
              {boardMessage && (
                <div className="mt-2.5 px-3 py-1 rounded-xl bg-brownie-card border border-brownie-milkChoco">
                  <p className="font-serif italic text-xs text-brownie-warmCream">"{boardMessage}"</p>
                </div>
              )}
            </div>

            <div className="space-y-1.5 pt-2 border-t border-brownie-milkChoco text-xs">
              <div className="flex justify-between text-brownie-muted">
                <span>Base ({selectedWeight.weightKg}kg)</span>
                <span className="font-bold text-brownie-cream">₹{basePrice}</span>
              </div>
              {flavorSurcharge > 0 && (
                <div className="flex justify-between text-brownie-muted">
                  <span>Flavor ({selectedFlavor.tier})</span>
                  <span className="font-bold text-brownie-cream">+₹{flavorSurcharge}</span>
                </div>
              )}
              {totalDietarySurcharge > 0 && (
                <div className="flex justify-between text-brownie-muted">
                  <span>Dietary Surcharge</span>
                  <span className="font-bold text-brownie-cream">+₹{totalDietarySurcharge}</span>
                </div>
              )}
              <div className="flex justify-between text-brownie-muted">
                <span>Design ({selectedStyle.name})</span>
                <span className="font-bold text-brownie-cream">+₹{customDesignCharge}</span>
              </div>
              <div className="flex justify-between text-brownie-muted">
                <span>Chilled Delivery</span>
                <span className="font-bold text-brownie-cream">+₹{deliveryCharge}</span>
              </div>

              <div className="pt-2.5 border-t border-brownie-milkChoco flex justify-between items-baseline">
                <span className="font-bold text-sm text-brownie-cream">Total</span>
                <span className="text-2xl font-black text-brownie-caramel">₹{totalAmount}</span>
              </div>
            </div>

            <div className="p-2.5 bg-brownie-base rounded-xl border border-brownie-milkChoco text-[11px] text-brownie-muted flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brownie-rose shrink-0" />
              <span>Baked to order • Non-cancellable.</span>
            </div>

            <button
              onClick={handleProceedToCheckout}
              className="w-full py-3.5 px-4 rounded-2xl bg-brownie-caramel hover:bg-brownie-caramelHover text-brownie-cream font-bold text-sm flex items-center justify-center gap-2 shadow-caramel-glow transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Proceed to Checkout (₹{totalAmount})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
