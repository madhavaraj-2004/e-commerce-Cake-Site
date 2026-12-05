import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  QrCode,
  CreditCard,
  MapPin,
  Calendar,
  AlertTriangle,
  Lock,
  ArrowRight,
  Zap,
  Banknote
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function CheckoutPage({ navigate }) {
  const { activeItem, addCustomerOrder } = useCart();
  const { user, authFetch } = useAuth();

  const [customer, setCustomer] = useState({
    name: user?.name || 'Rhea Sen',
    phone: user?.phone || '+91 98765 43210',
    email: user?.email || 'rhea.sen@gmail.com',
    street: user?.address?.street || 'Flat 402, Magnolia Orchards, 12th Main',
    area: user?.address?.area || 'Indiranagar',
    city: user?.address?.city || 'Bangalore',
    pincode: user?.address?.pincode || '560038'
  });

  useEffect(() => {
    if (user) {
      setCustomer((prev) => ({
        name: user.name || prev.name,
        phone: user.phone || prev.phone,
        email: user.email || prev.email,
        street: user.address?.street || prev.street,
        area: user.address?.area || prev.area,
        city: user.address?.city || prev.city,
        pincode: user.address?.pincode || prev.pincode
      }));
    }
  }, [user]);

  const [deliveryDate, setDeliveryDate] = useState(
    activeItem?.deliveryDate || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [deliverySlot, setDeliverySlot] = useState(
    activeItem?.deliverySlot || 'Evening (4:00 PM - 8:00 PM)'
  );

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [selectedUpiApp, setSelectedUpiApp] = useState('GPay');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showUpiModal, setShowUpiModal] = useState(false);

  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const pricing = activeItem?.pricingBreakdown || {
    basePrice: 1335,
    flavorSurcharge: 225,
    dietarySurcharge: 75,
    customDesignCharge: 250,
    deliveryCharge: 65,
    totalAmount: 1950
  };

  const handleInputChange = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = () => {
    setErrorMessage('');

    if (!customer.name || !customer.phone || !customer.street || !customer.area) {
      setErrorMessage('Please complete all contact and delivery address fields.');
      return;
    }

    if (!disclaimerAccepted) {
      setErrorMessage('Please accept the non-cancellation policy before confirming.');
      return;
    }

    if (paymentMethod === 'UPI') {
      setShowUpiModal(true);
      return;
    }

    executeOrderSubmission({
      method: 'COD',
      status: 'Pending',
      transactionId: `COD-${Date.now().toString().slice(-6)}`,
      upiApp: null
    });
  };

  const handleSimulateUpiSuccess = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setShowUpiModal(false);
      executeOrderSubmission({
        method: 'UPI',
        status: 'Completed',
        transactionId: `UPI-TXN-${Date.now().toString().slice(-7)}`,
        upiApp: selectedUpiApp
      });
    }, 900);
  };

  const executeOrderSubmission = async (paymentDetails) => {
    try {
      const orderPayload = {
        customer: {
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          address: {
            street: customer.street,
            area: customer.area,
            city: customer.city,
            pincode: customer.pincode
          }
        },
        baker: {
          id: activeItem?.bakerId || 'baker_1',
          name: activeItem?.bakerName || 'Chef Ananya Sharma',
          area: customer.area
        },
        cakeDetails: {
          title: activeItem?.title || 'Custom Artisan Celebration Cake',
          category: activeItem?.category || 'Theme Cakes',
          flavor: activeItem?.flavor || 'Wild Strawberry & Vanilla Chantilly',
          flavorTier: activeItem?.flavorTier || 'Exotic',
          weightKg: activeItem?.weightKg || 1.5,
          guestCount: activeItem?.guestCount || 15,
          isEggless: activeItem?.isEggless ?? true,
          isVegan: activeItem?.isVegan ?? false,
          isSugarFree: activeItem?.isSugarFree ?? false,
          tierCount: activeItem?.tierCount || 1,
          themeOrDesign: activeItem?.themeOrDesign || 'Artisan Custom Celebration',
          boardMessage: activeItem?.boardMessage || '',
          referenceImageUrl: activeItem?.referenceImageUrl || ''
        },
        pricingBreakdown: pricing,
        deliveryDate,
        deliverySlot,
        payment: paymentDetails,
        cancellationAllowed: false,
        cancellationDisclaimer: 'Custom home-baked cakes are prepared upon order confirmation and cannot be cancelled or refunded.',
        disclaimerAccepted: true
      };

      const res = await authFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      const data = await res.json();

      if (data.success) {
        try {
          confetti({
            particleCount: 80,
            spread: 65,
            origin: { y: 0.6 },
            colors: ['#D96B43', '#E86A8D', '#FFF8F6']
          });
        } catch (e) {}

        addCustomerOrder(data.data);
        navigate(`/profile?orderId=${data.data.orderId}`);
      } else {
        setErrorMessage(data.message || 'Failed to place order.');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Server error submitting order.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-7 pb-20">
      {/* Header */}
      <div className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-7 rounded-2xl border border-brownie-milkChoco shadow-brownie-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brownie-caramel uppercase tracking-widest mb-1">
            <Lock className="w-3.5 h-3.5" />
            Secure Checkout
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brownie-cream">
            Confirm Your Order
          </h1>
          <p className="text-xs text-brownie-muted mt-0.5">
            Instant UPI or Cash on Delivery • Scratch-baked to order.
          </p>
        </div>

        <div className="bg-brownie-base px-4 py-3 rounded-2xl border border-brownie-milkChoco text-right">
          <span className="text-[10px] text-brownie-muted font-bold uppercase block">Total Payable</span>
          <span className="text-2xl font-black text-brownie-caramel">₹{pricing.totalAmount}</span>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-brownie-milkChoco space-y-4">
            <h2 className="font-serif text-lg font-bold text-brownie-cream flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brownie-caramel" />
              <span>Delivery Details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-brownie-muted mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={customer.name}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco font-semibold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                />
              </div>

              <div>
                <label className="block font-bold text-brownie-muted mb-1">Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={customer.phone}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco font-semibold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-brownie-muted mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={customer.email}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco font-semibold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-brownie-muted mb-1">Street / Apartment</label>
                <input
                  type="text"
                  name="street"
                  value={customer.street}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco font-semibold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                />
              </div>

              <div>
                <label className="block font-bold text-brownie-muted mb-1">Area</label>
                <input
                  type="text"
                  name="area"
                  value={customer.area}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco font-semibold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                />
              </div>

              <div>
                <label className="block font-bold text-brownie-muted mb-1">PIN Code</label>
                <input
                  type="text"
                  name="pincode"
                  value={customer.pincode}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco font-semibold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                />
              </div>
            </div>
          </section>

          <section className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-brownie-milkChoco space-y-4">
            <h2 className="font-serif text-lg font-bold text-brownie-cream flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brownie-caramel" />
              <span>Date & Slot</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-brownie-muted mb-1">Delivery Date (Min 24h notice)</label>
                <input
                  type="date"
                  value={deliveryDate}
                  min={new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco font-bold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                />
              </div>

              <div>
                <label className="block font-bold text-brownie-muted mb-1">Time Window</label>
                <select
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brownie-base border border-brownie-milkChoco font-bold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                >
                  <option value="Morning (9:00 AM - 1:00 PM)">Morning (9:00 AM - 1:00 PM)</option>
                  <option value="Evening (4:00 PM - 8:00 PM)">Evening (4:00 PM - 8:00 PM)</option>
                  <option value="Exact Midnight Delivery">Midnight Delivery (11:45 PM)</option>
                </select>
              </div>
            </div>
          </section>

          {/* Payment Options: Instant UPI & COD */}
          <section className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-brownie-milkChoco space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-brownie-cream flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-brownie-caramel" />
                <span>Payment Method</span>
              </h2>
              <span className="text-[11px] font-bold text-brownie-rose uppercase tracking-wider">UPI / COD Only</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div
                onClick={() => setPaymentMethod('UPI')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  paymentMethod === 'UPI'
                    ? 'border-brownie-caramel bg-brownie-caramel/10 shadow-caramel-glow'
                    : 'border-brownie-milkChoco bg-brownie-base/75 hover:border-brownie-caramel/50'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="font-bold text-sm text-brownie-cream flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-brownie-caramel" />
                      Instant UPI
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-brownie-rose text-brownie-cream font-black text-[10px] uppercase">
                      Instant
                    </span>
                  </div>
                  <p className="text-xs text-brownie-muted">Zero-fee QR or app intent settlement.</p>
                </div>

                <div className="mt-3.5 flex items-center gap-1.5 text-[11px] font-extrabold">
                  <span className="bg-brownie-warmCream text-brownie-base px-2.5 py-0.5 rounded-md">GPay</span>
                  <span className="bg-brownie-warmCream text-brownie-base px-2.5 py-0.5 rounded-md">PhonePe</span>
                  <span className="bg-brownie-warmCream text-brownie-base px-2.5 py-0.5 rounded-md">Paytm</span>
                </div>
              </div>

              <div
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  paymentMethod === 'COD'
                    ? 'border-brownie-caramel bg-brownie-caramel/10 shadow-caramel-glow'
                    : 'border-brownie-milkChoco bg-brownie-base/75 hover:border-brownie-caramel/50'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="font-bold text-sm text-brownie-cream flex items-center gap-1.5">
                      <Banknote className="w-4 h-4 text-emerald-400" />
                      Cash on Delivery
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-brownie-warmCream text-brownie-base font-black text-[10px] uppercase">
                      COD
                    </span>
                  </div>
                  <p className="text-xs text-brownie-muted">Pay cash upon doorstep delivery.</p>
                </div>

                <span className="mt-3.5 text-[11px] font-semibold text-emerald-300">
                  Verified doorstep handover
                </span>
              </div>
            </div>
          </section>

          {/* Strict No-Cancellation Disclaimer */}
          <section className="bg-red-950/35 backdrop-blur-md border border-red-500/40 rounded-2xl p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-xs text-red-200 uppercase tracking-wider">
                  Strict No-Cancellation Policy
                </h4>
                <p className="text-xs text-brownie-cream/90 font-medium">
                  "Custom home-baked cakes are prepared upon order confirmation and cannot be cancelled or refunded."
                </p>
                <p className="text-[11px] text-brownie-muted">
                  Locks <code className="bg-brownie-base px-1.5 py-0.5 rounded text-brownie-caramel font-semibold">cancellationAllowed = false</code> at confirmation.
                </p>
              </div>
            </div>

            <label className="flex items-start gap-3 cursor-pointer pt-2.5 border-t border-red-500/25">
              <input
                type="checkbox"
                checked={disclaimerAccepted}
                onChange={(e) => setDisclaimerAccepted(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-brownie-caramel cursor-pointer shrink-0"
              />
              <span className="text-xs font-bold text-brownie-cream">
                I agree that this custom order is non-cancellable and non-refundable.
              </span>
            </label>
          </section>

          <button
            onClick={handlePlaceOrder}
            disabled={!disclaimerAccepted}
            className="w-full py-4 rounded-2xl bg-brownie-caramel hover:bg-brownie-caramelHover disabled:opacity-40 text-brownie-cream font-bold text-sm flex items-center justify-center gap-2 shadow-caramel-glow transition-all"
          >
            <span>Confirm & Place Order (₹{pricing.totalAmount})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Right Summary */}
        <div>
          <div className="bg-brownie-card/90 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-brownie-milkChoco shadow-brownie-card space-y-4 sticky top-24">
            <h3 className="font-serif text-lg font-bold text-brownie-cream">Order Summary</h3>

            <div className="flex gap-3 pb-4 border-b border-brownie-milkChoco">
              <img
                src={activeItem?.referenceImageUrl || 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=400&q=80'}
                alt="Cake"
                className="w-16 h-16 rounded-2xl object-cover border border-brownie-milkChoco shrink-0"
              />
              <div>
                <h4 className="font-serif font-bold text-sm text-brownie-cream leading-snug">
                  {activeItem?.title || 'Artisan Celebration Cake'}
                </h4>
                <span className="text-xs font-bold text-brownie-rose block mt-0.5">
                  {activeItem?.weightKg || 1.5} kg • {activeItem?.tierCount || 1} Tier
                </span>
                <span className="text-[11px] text-brownie-muted block">
                  {activeItem?.bakerName || 'Chef Ananya Sharma'}
                </span>
              </div>
            </div>

            {activeItem?.boardMessage && (
              <div className="p-2.5 bg-brownie-base rounded-xl border border-brownie-milkChoco text-xs">
                <span className="text-[10px] font-bold text-brownie-muted uppercase block">Inscription</span>
                <p className="font-serif italic text-brownie-warmCream">"{activeItem.boardMessage}"</p>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {activeItem?.isEggless && (
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-[10px]">
                  100% Eggless
                </span>
              )}
              {activeItem?.isVegan && (
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-[10px]">
                  Vegan
                </span>
              )}
              {activeItem?.isSugarFree && (
                <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-[10px]">
                  Sugar-Free
                </span>
              )}
            </div>

            <div className="space-y-1.5 text-xs pt-2 border-t border-brownie-milkChoco">
              <div className="flex justify-between text-brownie-muted">
                <span>Base Cake</span>
                <span className="font-bold text-brownie-cream">₹{pricing.basePrice}</span>
              </div>
              {pricing.flavorSurcharge > 0 && (
                <div className="flex justify-between text-brownie-muted">
                  <span>Flavor Tier</span>
                  <span className="font-bold text-brownie-cream">+₹{pricing.flavorSurcharge}</span>
                </div>
              )}
              {pricing.dietarySurcharge > 0 && (
                <div className="flex justify-between text-brownie-muted">
                  <span>Dietary</span>
                  <span className="font-bold text-brownie-cream">+₹{pricing.dietarySurcharge}</span>
                </div>
              )}
              <div className="flex justify-between text-brownie-muted">
                <span>Artisan Design</span>
                <span className="font-bold text-brownie-cream">+₹{pricing.customDesignCharge}</span>
              </div>
              <div className="flex justify-between text-brownie-muted">
                <span>Chilled Delivery</span>
                <span className="font-bold text-brownie-cream">+₹{pricing.deliveryCharge}</span>
              </div>

              <div className="pt-2.5 border-t border-brownie-milkChoco flex justify-between items-baseline">
                <span className="font-bold text-sm text-brownie-cream">Total</span>
                <span className="text-2xl font-black text-brownie-caramel">₹{pricing.totalAmount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* UPI Modal */}
      {showUpiModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brownie-card rounded-2xl max-w-md w-full p-6 space-y-5 border border-brownie-caramel/60 shadow-brownie-card">
            <div className="flex justify-between items-start border-b border-brownie-milkChoco pb-3">
              <div>
                <span className="px-2 py-0.5 rounded-md bg-brownie-rose text-brownie-cream font-bold text-[10px] uppercase">
                  Instant UPI
                </span>
                <h3 className="font-serif text-xl font-bold text-brownie-cream mt-1">
                  Scan & Pay
                </h3>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-brownie-muted">Amount</span>
                <div className="text-xl font-black text-brownie-caramel">₹{pricing.totalAmount}</div>
              </div>
            </div>

            <div className="bg-brownie-base p-4 rounded-2xl border border-brownie-milkChoco text-center space-y-2">
              <div className="w-36 h-36 bg-brownie-warmCream mx-auto rounded-xl flex items-center justify-center p-2">
                <QrCode className="w-28 h-28 text-brownie-base" />
              </div>
              <p className="text-[11px] font-semibold text-brownie-muted">
                Scan with GPay, PhonePe, or Paytm
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-brownie-muted">Select UPI App:</span>
              <div className="grid grid-cols-3 gap-2">
                {['GPay', 'PhonePe', 'Paytm'].map((app) => (
                  <button
                    key={app}
                    type="button"
                    onClick={() => setSelectedUpiApp(app)}
                    className={`py-2 px-3 rounded-xl border font-bold text-xs transition-all ${
                      selectedUpiApp === app
                        ? 'border-brownie-caramel bg-brownie-caramel text-brownie-cream shadow-caramel-glow'
                        : 'border-brownie-milkChoco bg-brownie-base text-brownie-muted hover:text-brownie-cream'
                    }`}
                  >
                    {app}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                onClick={handleSimulateUpiSuccess}
                disabled={isProcessingPayment}
                className="w-full py-3.5 rounded-xl bg-brownie-caramel hover:bg-brownie-caramelHover text-brownie-cream font-bold text-sm shadow-caramel-glow transition-all"
              >
                {isProcessingPayment ? 'Verifying Settlement...' : `Verify & Pay ₹${pricing.totalAmount} (${selectedUpiApp})`}
              </button>

              <button
                onClick={() => setShowUpiModal(false)}
                className="w-full py-2 text-xs font-bold text-brownie-muted hover:text-brownie-cream"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
