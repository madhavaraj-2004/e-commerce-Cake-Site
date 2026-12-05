const bcrypt = require('bcryptjs');

const SEED_BAKERS = [
  {
    id: 'baker_1',
    name: 'Chef Ananya Sharma',
    brandName: 'Sweet Sanctuary Studio',
    tagline: 'Artisan Pastry Chef & 100% Eggless Patisserie',
    bio: 'Crafting botanical celebration cakes, delicate macarons, and dark chocolate ganache tiers in Indiranagar.',
    avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80',
    coverImage: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=1200&q=80',
    phone: '+91 98450 12345',
    email: 'ananya@sweetsanctuary.in',
    upiVpa: 'ananya.sharma@okicici',
    rating: 4.95,
    reviewCount: 124,
    specialties: ['100% Eggless', 'Bento Cakes', 'Palette Florals', 'Bespoke Tiers'],
    isPureEgglessKitchen: true,
    leadTimeHours: 24,
    dailyCapacity: 4,
    location: {
      type: 'Point',
      coordinates: [77.6412, 12.9784]
    },
    address: {
      area: 'Indiranagar 100ft Road',
      city: 'Bangalore',
      pincode: '560038',
      landmark: 'Near Toit'
    },
    pricing: {
      basePerKg: 890,
      egglessSurchargePerKg: 50,
      veganSurchargePerKg: 80,
      sugarFreeSurchargePerKg: 70,
      deliveryBaseCharge: 50,
      deliveryPerKm: 15
    },
    bookedSlots: [
      { date: '2026-12-01', bookedCount: 2 },
      { date: '2026-12-02', bookedCount: 1 }
    ]
  },
  {
    id: 'baker_2',
    name: 'Farhan & Meera Qureshi',
    brandName: 'The Crumb Theory',
    tagline: 'Modern Textured Cakes & Gourmet Tiers',
    bio: 'Obsessed with edible geometry, gold foil leafing, and rich pistachio praline layers.',
    avatar: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=400&q=80',
    coverImage: 'https://images.unsplash.com/photo-1542826438-bd32f43d626f?auto=format&fit=crop&w=1200&q=80',
    phone: '+91 99001 88223',
    email: 'thecrumbtheory@gmail.com',
    upiVpa: 'crumbtheory@ybl',
    rating: 4.88,
    reviewCount: 89,
    specialties: ['Textured Cakes', 'Pistachio Kunafa', 'Wedding Tiers', 'Cupcakes'],
    isPureEgglessKitchen: false,
    leadTimeHours: 48,
    dailyCapacity: 3,
    location: {
      type: 'Point',
      coordinates: [77.6192, 12.9352]
    },
    address: {
      area: 'Koramangala 4th Block',
      city: 'Bangalore',
      pincode: '560034',
      landmark: 'Near Sony World Signal'
    },
    pricing: {
      basePerKg: 950,
      egglessSurchargePerKg: 50,
      veganSurchargePerKg: 90,
      sugarFreeSurchargePerKg: 80,
      deliveryBaseCharge: 60,
      deliveryPerKm: 16
    },
    bookedSlots: [
      { date: '2026-12-02', bookedCount: 3 }
    ]
  },
  {
    id: 'baker_3',
    name: 'Priya Iyer',
    brandName: 'Green Whisk Bakery',
    tagline: '100% Plant-Based & Sugar-Free Cakes',
    bio: 'Gut-friendly indulgence using almond butter, oat milk, and natural jaggery.',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    coverImage: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80',
    phone: '+91 97312 45678',
    email: 'priya@greenwhisk.in',
    upiVpa: 'greenwhisk@okhdfcbank',
    rating: 4.92,
    reviewCount: 67,
    specialties: ['100% Vegan', 'Sugar-Free', 'Gluten-Friendly', 'Cupcakes'],
    isPureEgglessKitchen: true,
    leadTimeHours: 24,
    dailyCapacity: 5,
    location: {
      type: 'Point',
      coordinates: [77.5913, 12.925]
    },
    address: {
      area: 'Jayanagar 4th T Block',
      city: 'Bangalore',
      pincode: '560041',
      landmark: 'Near Cool Joint'
    },
    pricing: {
      basePerKg: 880,
      egglessSurchargePerKg: 0,
      veganSurchargePerKg: 0,
      sugarFreeSurchargePerKg: 50,
      deliveryBaseCharge: 55,
      deliveryPerKm: 14
    },
    bookedSlots: []
  },
  {
    id: 'baker_4',
    name: 'Kavita Menon',
    brandName: 'The Petite Bento Co.',
    tagline: 'Miniature Celebration & Vintage Bento Cakes',
    bio: 'Specializing in 350g–500g lunchbox cakes with hand-piped lettering and mini florals.',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    coverImage: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=1200&q=80',
    phone: '+91 91234 56789',
    email: 'kavita@petitebento.com',
    upiVpa: 'petitebento@paytm',
    rating: 4.96,
    reviewCount: 156,
    specialties: ['Bento Cakes', 'Vintage Lettering', 'Cupcakes', '24h Express'],
    isPureEgglessKitchen: true,
    leadTimeHours: 24,
    dailyCapacity: 8,
    location: {
      type: 'Point',
      coordinates: [77.6784, 12.9279]
    },
    address: {
      area: 'HSR Layout Sector 2',
      city: 'Bangalore',
      pincode: '560102',
      landmark: 'Near Agara Lake'
    },
    pricing: {
      basePerKg: 820,
      egglessSurchargePerKg: 40,
      veganSurchargePerKg: 70,
      sugarFreeSurchargePerKg: 60,
      deliveryBaseCharge: 45,
      deliveryPerKm: 13
    },
    bookedSlots: []
  }
];

function createSeedUsers() {
  const adminHash = bcrypt.hashSync('Admin@123', 10);
  const customerHash = bcrypt.hashSync('Baker@123', 10);

  return [
    {
      id: 'usr_admin_1',
      name: 'Vikram Rao (Admin)',
      email: 'admin@bakernest.in',
      password: adminHash,
      role: 'Admin',
      authProvider: 'local',
      phone: '+91 98000 11111',
      address: {
        street: 'HQ Suite 10, MG Road',
        area: 'Central Bangalore',
        city: 'Bangalore',
        pincode: '560001'
      },
      isActive: true,
      createdAt: '2026-11-01T08:00:00.000Z',
      lastLoginAt: '2026-12-01T07:30:00.000Z'
    },
    {
      id: 'usr_cust_1',
      name: 'Rhea Sen',
      email: 'rhea.sen@gmail.com',
      password: customerHash,
      role: 'Customer',
      authProvider: 'local',
      phone: '+91 98765 43210',
      address: {
        street: 'Flat 402, Magnolia Orchards, 12th Main',
        area: 'Indiranagar',
        city: 'Bangalore',
        pincode: '560038'
      },
      isActive: true,
      createdAt: '2026-11-10T10:15:00.000Z',
      lastLoginAt: '2026-11-29T10:30:00.000Z'
    },
    {
      id: 'usr_cust_2',
      name: 'Aditya Nair',
      email: 'aditya.nair@outlook.com',
      password: customerHash,
      role: 'Customer',
      authProvider: 'google',
      googleId: 'google-oauth-aditya-9921',
      phone: '+91 97401 22334',
      address: {
        street: 'Villa 14, Whispering Palms',
        area: 'Koramangala 4th Block',
        city: 'Bangalore',
        pincode: '560034'
      },
      isActive: true,
      createdAt: '2026-11-14T12:00:00.000Z',
      lastLoginAt: '2026-11-28T14:20:00.000Z'
    },
    {
      id: 'usr_cust_3',
      name: 'Sneha Kulkarni',
      email: 'sneha.k@gmail.com',
      password: customerHash,
      role: 'Customer',
      authProvider: 'local',
      phone: '+91 99887 76655',
      address: {
        street: 'Apt 2B, Sunshine Towers, 5th Cross',
        area: 'Jayanagar',
        city: 'Bangalore',
        pincode: '560041'
      },
      isActive: true,
      createdAt: '2026-11-18T16:40:00.000Z',
      lastLoginAt: '2026-11-29T18:00:00.000Z'
    }
  ];
}

const INITIAL_ORDERS = [
  {
    orderId: 'BN-10821',
    userId: 'usr_cust_1',
    customer: {
      name: 'Rhea Sen',
      phone: '+91 98765 43210',
      email: 'rhea.sen@gmail.com',
      address: {
        street: 'Flat 402, Magnolia Orchards, 12th Main',
        area: 'Indiranagar',
        city: 'Bangalore',
        pincode: '560038'
      }
    },
    baker: {
      id: 'baker_1',
      name: 'Chef Ananya Sharma',
      area: 'Indiranagar',
      phone: '+91 98450 12345'
    },
    cakeDetails: {
      title: 'Wild Strawberry & Vanilla Chantilly',
      category: 'Theme Cakes',
      flavor: 'Wild Strawberry & Vanilla Chantilly',
      flavorTier: 'Exotic',
      weightKg: 1.5,
      guestCount: 15,
      isEggless: true,
      isVegan: false,
      isSugarFree: false,
      tierCount: 1,
      themeOrDesign: 'Butterfly Florals & Cream Swirls',
      boardMessage: 'Happy 5th Birthday Siya!',
      referenceImageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80'
    },
    pricingBreakdown: {
      basePrice: 1335,
      flavorSurcharge: 225,
      dietarySurcharge: 75,
      customDesignCharge: 250,
      deliveryCharge: 65,
      totalAmount: 1950
    },
    deliveryDate: '2026-12-03',
    deliverySlot: 'Evening (4:00 PM - 8:00 PM)',
    payment: {
      method: 'UPI',
      status: 'Completed',
      transactionId: 'UPI-REF-9923841',
      upiApp: 'GPay',
      paidAt: '2026-11-29T10:30:00.000Z'
    },
    status: 'Baking',
    statusHistory: [
      {
        status: 'Order Confirmed',
        timestamp: new Date('2026-11-29T10:31:00.000Z'),
        note: 'Verified via Instant UPI. Sent to kitchen.'
      },
      {
        status: 'Baking',
        timestamp: new Date('2026-11-30T09:00:00.000Z'),
        note: 'Sponge baked, cooling for crumb-coat.'
      }
    ],
    cancellationAllowed: false,
    cancellationDisclaimer: 'Custom home-baked cakes are prepared upon order confirmation and cannot be cancelled or refunded.',
    disclaimerAccepted: true,
    createdAt: '2026-11-29T10:31:00.000Z',
    updatedAt: '2026-11-30T09:00:00.000Z'
  },
  {
    orderId: 'BN-10822',
    userId: 'usr_cust_2',
    customer: {
      name: 'Aditya Nair',
      phone: '+91 97401 22334',
      email: 'aditya.nair@outlook.com',
      address: {
        street: 'Villa 14, Whispering Palms',
        area: 'Koramangala 4th Block',
        city: 'Bangalore',
        pincode: '560034'
      }
    },
    baker: {
      id: 'baker_2',
      name: 'Farhan & Meera Qureshi',
      area: 'Koramangala',
      phone: '+91 99001 88223'
    },
    cakeDetails: {
      title: 'Roasted Pistachio & Kunafa Crisp 2-Tier',
      category: 'Custom Tiered',
      flavor: 'Roasted Pistachio & Kunafa Crisp',
      flavorTier: 'Gourmet',
      weightKg: 2.5,
      guestCount: 25,
      isEggless: true,
      isVegan: false,
      isSugarFree: false,
      tierCount: 2,
      themeOrDesign: 'Palette Knife Texture with Gold Leaf',
      boardMessage: 'Forever & Always A&M',
      referenceImageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80'
    },
    pricingBreakdown: {
      basePrice: 2375,
      flavorSurcharge: 625,
      dietarySurcharge: 125,
      customDesignCharge: 380,
      deliveryCharge: 80,
      totalAmount: 3585
    },
    deliveryDate: '2026-12-04',
    deliverySlot: 'Morning (9:00 AM - 1:00 PM)',
    payment: {
      method: 'UPI',
      status: 'Completed',
      transactionId: 'UPI-REF-4491028',
      upiApp: 'PhonePe',
      paidAt: '2026-11-28T14:20:00.000Z'
    },
    status: 'Decorating',
    statusHistory: [
      {
        status: 'Order Confirmed',
        timestamp: new Date('2026-11-28T14:21:00.000Z'),
        note: 'UPI payment received.'
      },
      {
        status: 'Baking',
        timestamp: new Date('2026-11-29T11:00:00.000Z'),
        note: 'Tiers assembled and crumb-coated.'
      },
      {
        status: 'Decorating',
        timestamp: new Date('2026-11-30T14:30:00.000Z'),
        note: 'Applying gold leaf and pistachio kunafa crust.'
      }
    ],
    cancellationAllowed: false,
    cancellationDisclaimer: 'Custom home-baked cakes are prepared upon order confirmation and cannot be cancelled or refunded.',
    disclaimerAccepted: true,
    createdAt: '2026-11-28T14:21:00.000Z',
    updatedAt: '2026-11-30T14:30:00.000Z'
  },
  {
    orderId: 'BN-10823',
    userId: 'usr_cust_3',
    customer: {
      name: 'Sneha Kulkarni',
      phone: '+91 99887 76655',
      email: 'sneha.k@gmail.com',
      address: {
        street: 'Apt 2B, Sunshine Towers, 5th Cross',
        area: 'Jayanagar',
        city: 'Bangalore',
        pincode: '560041'
      }
    },
    baker: {
      id: 'baker_3',
      name: 'Priya Iyer',
      area: 'Jayanagar',
      phone: '+91 97312 45678'
    },
    cakeDetails: {
      title: 'Dark Cocoa & Date Fudge Cake',
      category: 'Eggless Delights',
      flavor: 'Dark Cocoa & Medjool Date Fudge',
      flavorTier: 'Classic',
      weightKg: 1.0,
      guestCount: 8,
      isEggless: true,
      isVegan: true,
      isSugarFree: true,
      tierCount: 1,
      themeOrDesign: 'Rustic Berry & Cashew Cream',
      boardMessage: 'Happy 60th Papa!',
      referenceImageUrl: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=600&q=80'
    },
    pricingBreakdown: {
      basePrice: 880,
      flavorSurcharge: 0,
      dietarySurcharge: 130,
      customDesignCharge: 150,
      deliveryCharge: 60,
      totalAmount: 1220
    },
    deliveryDate: '2026-12-02',
    deliverySlot: 'Evening (4:00 PM - 8:00 PM)',
    payment: {
      method: 'COD',
      status: 'Pending',
      transactionId: '',
      upiApp: null,
      paidAt: null
    },
    status: 'Out for Delivery',
    statusHistory: [
      {
        status: 'Order Confirmed',
        timestamp: new Date('2026-11-29T18:00:00.000Z'),
        note: 'Cash on Delivery confirmed.'
      },
      {
        status: 'Baking',
        timestamp: new Date('2026-11-30T08:00:00.000Z'),
        note: 'Vegan batter baked.'
      },
      {
        status: 'Decorating',
        timestamp: new Date('2026-11-30T12:00:00.000Z'),
        note: 'Fresh berries and cashew cream garnished.'
      },
      {
        status: 'Out for Delivery',
        timestamp: new Date('2026-11-30T16:45:00.000Z'),
        note: 'Dispatched via chilled courier.'
      }
    ],
    cancellationAllowed: false,
    cancellationDisclaimer: 'Custom home-baked cakes are prepared upon order confirmation and cannot be cancelled or refunded.',
    disclaimerAccepted: true,
    createdAt: '2026-11-29T18:00:00.000Z',
    updatedAt: '2026-11-30T16:45:00.000Z'
  }
];

module.exports = {
  SEED_BAKERS,
  INITIAL_ORDERS,
  createSeedUsers
};
