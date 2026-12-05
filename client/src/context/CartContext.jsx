import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

const DEFAULT_CAKE = {
  title: 'Artisan Wild Strawberry & Chantilly Dream',
  category: 'Theme Cakes',
  flavor: 'Wild Strawberry & Madagascan Vanilla Chantilly',
  flavorTier: 'Exotic',
  weightKg: 1.5,
  guestCount: 15,
  isEggless: true,
  isVegan: false,
  isSugarFree: false,
  tierCount: 1,
  designComplexity: 'floral-piped',
  themeOrDesign: 'Enchanted Butterfly & Buttercream Florals',
  boardMessage: 'Happy Birthday!',
  referenceImageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80',
  bakerName: 'Chef Ananya Sharma',
  bakerId: 'baker_1',
  bakerVpa: 'ananya.sharma@okicici',
  deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  deliverySlot: 'Evening (4:00 PM - 8:00 PM)',
  pricingBreakdown: {
    basePrice: 1335,
    flavorSurcharge: 225,
    dietarySurcharge: 75,
    customDesignCharge: 250,
    deliveryCharge: 65,
    totalAmount: 1950
  }
};

export function CartProvider({ children }) {
  const [activeItem, setActiveItem] = useState(() => {
    try {
      const saved = localStorage.getItem('bakernest_active_item');
      return saved ? JSON.parse(saved) : DEFAULT_CAKE;
    } catch {
      return DEFAULT_CAKE;
    }
  });

  const [customerOrders, setCustomerOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('bakernest_customer_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('bakernest_active_item', JSON.stringify(activeItem));
    } catch (e) {
      console.error(e);
    }
  }, [activeItem]);

  useEffect(() => {
    try {
      localStorage.setItem('bakernest_customer_orders', JSON.stringify(customerOrders));
    } catch (e) {
      console.error(e);
    }
  }, [customerOrders]);

  // Handle PWA BeforeInstallPrompt
  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const triggerPWAInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstallable(false);
      setDeferredPrompt(null);
    }
  };

  const setItemFromQuote = (quoteCard) => {
    const newItem = {
      title: quoteCard.title || `${quoteCard.weightKg}kg ${quoteCard.flavor}`,
      category: quoteCard.weightKg <= 0.5 ? 'Bento Cakes' : (quoteCard.tiers > 1 ? 'Custom Tiered' : 'Theme Cakes'),
      flavor: quoteCard.flavor,
      flavorTier: quoteCard.flavorTier || 'Classic',
      weightKg: quoteCard.weightKg,
      guestCount: quoteCard.guestCount || 10,
      isEggless: quoteCard.isEggless,
      isVegan: quoteCard.isVegan || false,
      isSugarFree: quoteCard.isSugarFree || false,
      tierCount: quoteCard.tiers || 1,
      designComplexity: quoteCard.designComplexity || 'floral-piped',
      themeOrDesign: quoteCard.theme || 'Artisan Custom Celebration',
      boardMessage: quoteCard.boardMessage || '',
      referenceImageUrl: quoteCard.referenceImageUrl || 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80',
      bakerName: quoteCard.baker || 'Chef Ananya Sharma',
      bakerId: quoteCard.bakerId || 'baker_1',
      deliveryDate: quoteCard.deliveryDate || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      deliverySlot: quoteCard.deliverySlot || 'Evening (4:00 PM - 8:00 PM)',
      pricingBreakdown: quoteCard.pricingBreakdown || {
        basePrice: Math.round(quoteCard.weightKg * 850),
        flavorSurcharge: 0,
        dietarySurcharge: quoteCard.isEggless ? 50 * quoteCard.weightKg : 0,
        customDesignCharge: 200,
        deliveryCharge: 60,
        totalAmount: quoteCard.totalAmount
      }
    };
    setActiveItem(newItem);
  };

  const addCustomerOrder = (newOrder) => {
    setCustomerOrders((prev) => [newOrder, ...prev]);
  };

  const reorderPastCake = (pastOrder) => {
    const cake = {
      title: pastOrder.cakeDetails?.title || 'Artisan Reorder Cake',
      category: pastOrder.cakeDetails?.category || 'Theme Cakes',
      flavor: pastOrder.cakeDetails?.flavor,
      flavorTier: pastOrder.cakeDetails?.flavorTier || 'Classic',
      weightKg: pastOrder.cakeDetails?.weightKg || 1.0,
      guestCount: pastOrder.cakeDetails?.guestCount || 10,
      isEggless: pastOrder.cakeDetails?.isEggless || false,
      isVegan: pastOrder.cakeDetails?.isVegan || false,
      isSugarFree: pastOrder.cakeDetails?.isSugarFree || false,
      tierCount: pastOrder.cakeDetails?.tierCount || 1,
      designComplexity: 'floral-piped',
      themeOrDesign: pastOrder.cakeDetails?.themeOrDesign || 'Artisan Celebration',
      boardMessage: pastOrder.cakeDetails?.boardMessage || '',
      referenceImageUrl: pastOrder.cakeDetails?.referenceImageUrl || '',
      bakerName: pastOrder.baker?.name || 'Chef Ananya Sharma',
      bakerId: pastOrder.baker?.id || 'baker_1',
      deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      deliverySlot: 'Evening (4:00 PM - 8:00 PM)',
      pricingBreakdown: pastOrder.pricingBreakdown
    };
    setActiveItem(cake);
  };

  return (
    <CartContext.Provider
      value={{
        activeItem,
        setActiveItem,
        setItemFromQuote,
        customerOrders,
        addCustomerOrder,
        reorderPastCake,
        isInstallable,
        triggerPWAInstall
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
