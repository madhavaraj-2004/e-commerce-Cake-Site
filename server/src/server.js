require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Baker = require('./models/Baker');
const Order = require('./models/Order');
const User = require('./models/User');
const { protect, optionalAuth, requireAdmin } = require('./middleware/auth');
const { createAuthController, sanitizeUser } = require('./controllers/authController');
const { SEED_BAKERS, INITIAL_ORDERS, createSeedUsers } = require('./data/seedData');

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bakernest';

app.use(
  cors({
    origin: [CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true
  })
);
app.use(express.json());

// Resilient in-memory fallback store when MongoDB isn't active locally
let inMemoryBakers = [...SEED_BAKERS];
let inMemoryOrders = [...INITIAL_ORDERS];
let inMemoryUsers = createSeedUsers();
let isMongoConnected = false;

mongoose.connection.on('error', () => {
  isMongoConnected = false;
});

if (MONGO_URI) {
  mongoose
    .connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 })
    .then(async () => {
      isMongoConnected = true;
      console.log('Connected to MongoDB');

      if ((await Baker.countDocuments()) === 0) {
        await Baker.insertMany(SEED_BAKERS);
      }
      if ((await Order.countDocuments()) === 0) {
        await Order.insertMany(INITIAL_ORDERS);
      }
      if ((await User.countDocuments()) === 0) {
        await User.insertMany(createSeedUsers());
      }
    })
    .catch((err) => {
      console.log('MongoDB not reachable, using in-memory store:', err.message);
      isMongoConnected = false;
    });
}

function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// ============================================================================
// HEALTH & AUTH ROUTES
// ============================================================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    environment: NODE_ENV,
    port: PORT,
    clientUrl: CLIENT_URL,
    database: isMongoConnected ? 'mongodb' : 'in-memory'
  });
});

const authController = createAuthController(() => ({
  isMongoConnected: () => isMongoConnected,
  inMemoryUsers
}));

app.post('/api/auth/signup', authController.signup);
app.post('/api/auth/login', authController.login);
app.post('/api/auth/google', authController.googleAuth);
app.get('/api/auth/me', protect, authController.getMe);
app.put('/api/auth/profile', protect, authController.updateProfile);

// ============================================================================
// BAKER LISTINGS (Geospatial & Filtering)
// ============================================================================

app.get('/api/bakers', async (req, res) => {
  try {
    const { lat, lng, eggless, vegan, leadTime, rating, q } = req.query;
    const userLat = lat ? parseFloat(lat) : 12.9716;
    const userLng = lng ? parseFloat(lng) : 77.5946;

    let bakers = [];
    if (isMongoConnected) {
      const query = { isActive: true };
      if (eggless === 'true') query.isPureEgglessKitchen = true;
      if (leadTime) query.leadTimeHours = { $lte: parseInt(leadTime, 10) };
      if (rating) query.rating = { $gte: parseFloat(rating) };
      if (q) {
        query.$or = [
          { name: { $regex: q, $options: 'i' } },
          { brandName: { $regex: q, $options: 'i' } },
          { specialties: { $regex: q, $options: 'i' } }
        ];
      }
      bakers = await Baker.find(query).lean();
    } else {
      bakers = inMemoryBakers.filter((b) => {
        if (eggless === 'true' && !b.isPureEgglessKitchen) return false;
        if (vegan === 'true' && !b.specialties.some((s) => s.toLowerCase().includes('vegan'))) return false;
        if (leadTime && b.leadTimeHours > parseInt(leadTime, 10)) return false;
        if (rating && b.rating < parseFloat(rating)) return false;
        if (q) {
          const match = (b.name + ' ' + (b.brandName || '') + ' ' + b.specialties.join(' ')).toLowerCase();
          if (!match.includes(q.toLowerCase())) return false;
        }
        return true;
      });
    }

    const withDistance = bakers
      .map((baker) => {
        const coords = baker.location?.coordinates || [77.5946, 12.9716];
        const distanceKm = calculateHaversineDistance(userLat, userLng, coords[1], coords[0]);
        return { ...baker, distanceKm };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({
      success: true,
      count: withDistance.length,
      data: withDistance
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================================================
// UPI INTENT & CUSTOMER ORDER ENDPOINTS
// ============================================================================

function buildUpiDeepLink({ bakerVpa, amount, orderId }) {
  const pa = encodeURIComponent(bakerVpa || 'bakernest@okicici');
  const pn = encodeURIComponent('BakerNest');
  const am = Number(amount || 0).toFixed(2);
  const tn = encodeURIComponent(`Order_${orderId}`);
  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
}

// POST /api/payments/upi-intent - Generate standard mobile UPI deep-link URI
app.post('/api/payments/upi-intent', async (req, res) => {
  try {
    const { bakerId, bakerVpa: requestedVpa, amount, orderId } = req.body;
    const tempOrderId = orderId || `BN-${Math.floor(10000 + Math.random() * 90000)}`;

    let bakerVpa = requestedVpa || 'bakernest@okicici';
    if (bakerId && !requestedVpa) {
      let baker = null;
      if (isMongoConnected) {
        baker = await Baker.findOne({ id: bakerId }).lean().catch(() => null);
      } else {
        baker = inMemoryBakers.find((b) => b.id === bakerId || b._id?.toString() === bakerId);
      }
      if (baker?.upiVpa) bakerVpa = baker.upiVpa;
    }

    const upiDeepLink = buildUpiDeepLink({
      bakerVpa,
      amount,
      orderId: tempOrderId
    });

    res.json({
      success: true,
      orderId: tempOrderId,
      bakerVpa,
      upiDeepLink
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/orders - Place order (strictly locks cancellationAllowed = false)
app.post('/api/orders', optionalAuth, async (req, res) => {
  try {
    const orderData = req.body;
    const orderId = orderData.orderId || `BN-${Math.floor(10000 + Math.random() * 90000)}`;
    const bakerVpa = orderData.payment?.bakerVpa || 'ananya.sharma@okicici';
    const totalAmount = orderData.pricingBreakdown?.totalAmount || 0;
    const upiDeepLink =
      orderData.payment?.method === 'UPI'
        ? orderData.payment?.upiDeepLink || buildUpiDeepLink({ bakerVpa, amount: totalAmount, orderId })
        : '';

    const newOrder = {
      ...orderData,
      orderId,
      userId: req.user?.id || orderData.userId || null,
      payment: {
        ...orderData.payment,
        bakerVpa,
        upiDeepLink
      },
      cancellationAllowed: false,
      cancellationDisclaimer: 'Custom home-baked cakes are prepared upon order confirmation and cannot be cancelled or refunded.',
      disclaimerAccepted: true,
      status: 'Order Confirmed',
      statusHistory: [
        {
          status: 'Order Confirmed',
          timestamp: new Date(),
          note:
            orderData.payment?.method === 'UPI'
              ? `Paid via Instant UPI (${orderData.payment?.upiApp || 'UPI'}) - Ref: ${orderData.payment?.transactionId || 'UPI-VERIFIED'}`
              : 'Cash on Delivery confirmed.'
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (isMongoConnected) {
      const created = await Order.create(newOrder);
      return res.status(201).json({ success: true, data: created });
    }
    inMemoryOrders.unshift(newOrder);
    return res.status(201).json({ success: true, data: newOrder });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/orders - Customer orders (scoped to user if authenticated as Customer)
app.get('/api/orders', optionalAuth, async (req, res) => {
  try {
    const { startDate, endDate, status, email } = req.query;

    let orders = [];
    if (isMongoConnected) {
      const query = {};
      if (startDate || endDate) {
        query.deliveryDate = {};
        if (startDate) query.deliveryDate.$gte = startDate;
        if (endDate) query.deliveryDate.$lte = endDate;
      }
      if (status && status !== 'all') query.status = status;

      if (req.user && req.user.role !== 'Admin') {
        query.$or = [{ userId: req.user.id }, { 'customer.email': req.user.email }];
      } else if (email) {
        query['customer.email'] = email;
      }

      orders = await Order.find(query).sort({ createdAt: -1 }).lean();
    } else {
      orders = [...inMemoryOrders];
      if (req.user && req.user.role !== 'Admin') {
        orders = orders.filter(
          (o) =>
            o.userId === req.user.id ||
            o.customer?.email?.toLowerCase() === req.user.email.toLowerCase()
        );
      } else if (email) {
        orders = orders.filter((o) => o.customer?.email?.toLowerCase() === email.toLowerCase());
      }
      if (startDate) orders = orders.filter((o) => o.deliveryDate >= startDate);
      if (endDate) orders = orders.filter((o) => o.deliveryDate <= endDate);
      if (status && status !== 'all') orders = orders.filter((o) => o.status === status);
    }

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH /api/orders/:orderId/status - Update order stage (Admin or tracking demo)
app.patch('/api/orders/:orderId/status', protect, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, note } = req.body;

    const allowed = ['Order Confirmed', 'Baking', 'Decorating', 'Out for Delivery', 'Delivered'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order stage.' });
    }

    const historyEntry = {
      status,
      timestamp: new Date(),
      note: note || `Stage updated to ${status}`
    };

    if (isMongoConnected) {
      const updated = await Order.findOneAndUpdate(
        { orderId },
        {
          $set: { status, updatedAt: new Date() },
          $push: { statusHistory: historyEntry }
        },
        { new: true }
      );
      if (!updated) return res.status(404).json({ success: false, message: 'Order not found' });
      return res.json({ success: true, data: updated });
    }

    const idx = inMemoryOrders.findIndex((o) => o.orderId === orderId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Order not found' });

    inMemoryOrders[idx].status = status;
    inMemoryOrders[idx].statusHistory = inMemoryOrders[idx].statusHistory || [];
    inMemoryOrders[idx].statusHistory.push(historyEntry);
    inMemoryOrders[idx].updatedAt = new Date().toISOString();

    return res.json({ success: true, data: inMemoryOrders[idx] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================================================
// PROTECTED ADMIN CONTROL PANEL ENDPOINTS (JWT + role === 'Admin')
// ============================================================================

// GET /api/admin/orders - Full order list for Admin Portal
app.get('/api/admin/orders', protect, requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;

    let orders = [];
    if (isMongoConnected) {
      const query = {};
      if (startDate || endDate) {
        query.deliveryDate = {};
        if (startDate) query.deliveryDate.$gte = startDate;
        if (endDate) query.deliveryDate.$lte = endDate;
      }
      if (status && status !== 'all') query.status = status;
      orders = await Order.find(query).sort({ createdAt: -1 }).lean();
    } else {
      orders = [...inMemoryOrders];
      if (startDate) orders = orders.filter((o) => o.deliveryDate >= startDate);
      if (endDate) orders = orders.filter((o) => o.deliveryDate <= endDate);
      if (status && status !== 'all') orders = orders.filter((o) => o.status === status);
    }

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/admin/orders/export-csv - Protected CSV report export
app.get('/api/admin/orders/export-csv', protect, requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let orders = [];
    if (isMongoConnected) {
      const query = {};
      if (startDate || endDate) {
        query.deliveryDate = {};
        if (startDate) query.deliveryDate.$gte = startDate;
        if (endDate) query.deliveryDate.$lte = endDate;
      }
      orders = await Order.find(query).sort({ deliveryDate: 1 }).lean();
    } else {
      orders = inMemoryOrders.filter((o) => {
        if (startDate && o.deliveryDate < startDate) return false;
        if (endDate && o.deliveryDate > endDate) return false;
        return true;
      });
    }

    const headers = [
      'Order ID',
      'Date Created',
      'Delivery Date',
      'Delivery Slot',
      'Customer Name',
      'Customer Phone',
      'Customer Email',
      'Delivery Area',
      'Baker Name',
      'Cake Title',
      'Weight (kg)',
      'Flavor',
      'Eggless',
      'Vegan',
      'Board Message',
      'Payment Method',
      'Payment Status',
      'Total Amount (INR)',
      'Order Status',
      'Cancellation Allowed'
    ];

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      return `"${String(val).replace(/"/g, '""')}"`;
    };

    const rows = orders.map((o) => [
      escapeCsv(o.orderId),
      escapeCsv(o.createdAt ? String(o.createdAt).split('T')[0] : ''),
      escapeCsv(o.deliveryDate),
      escapeCsv(o.deliverySlot),
      escapeCsv(o.customer?.name),
      escapeCsv(o.customer?.phone),
      escapeCsv(o.customer?.email),
      escapeCsv(o.customer?.address?.area),
      escapeCsv(o.baker?.name),
      escapeCsv(o.cakeDetails?.title || o.cakeDetails?.flavor),
      escapeCsv(o.cakeDetails?.weightKg),
      escapeCsv(o.cakeDetails?.flavor),
      escapeCsv(o.cakeDetails?.isEggless ? 'Yes' : 'No'),
      escapeCsv(o.cakeDetails?.isVegan ? 'Yes' : 'No'),
      escapeCsv(o.cakeDetails?.boardMessage || 'None'),
      escapeCsv(o.payment?.method),
      escapeCsv(o.payment?.status),
      escapeCsv(o.pricingBreakdown?.totalAmount || 0),
      escapeCsv(o.status),
      escapeCsv(o.cancellationAllowed ? 'Yes' : 'No (Locked)')
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const filename = `BakerNest_Orders_${startDate || 'all'}_to_${endDate || 'latest'}.csv`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/admin/orders/bulk-delete - Protected bulk delete within date range
app.post('/api/admin/orders/bulk-delete', protect, requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate, confirmationText } = req.body;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Both startDate and endDate are required.'
      });
    }

    if (confirmationText !== 'PERMANENTLY DELETE') {
      return res.status(400).json({
        success: false,
        message: 'Type "PERMANENTLY DELETE" to authorize.'
      });
    }

    let deletedCount = 0;
    if (isMongoConnected) {
      const result = await Order.deleteMany({
        deliveryDate: { $gte: startDate, $lte: endDate }
      });
      deletedCount = result.deletedCount;
    } else {
      const before = inMemoryOrders.length;
      inMemoryOrders = inMemoryOrders.filter(
        (o) => !(o.deliveryDate >= startDate && o.deliveryDate <= endDate)
      );
      deletedCount = before - inMemoryOrders.length;
    }

    res.json({
      success: true,
      deletedCount,
      message: `Deleted ${deletedCount} orders between ${startDate} and ${endDate}.`
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/admin/customers - List registered customer records with order stats
app.get('/api/admin/customers', protect, requireAdmin, async (req, res) => {
  try {
    const { q } = req.query;

    let users = [];
    let orders = [];
    if (isMongoConnected) {
      users = await User.find({}).sort({ createdAt: -1 }).lean();
      orders = await Order.find({}).lean();
    } else {
      users = [...inMemoryUsers];
      orders = [...inMemoryOrders];
    }

    let enriched = users.map((u) => {
      const safe = sanitizeUser(u);
      const userOrders = orders.filter(
        (o) =>
          o.userId === safe.id ||
          o.customer?.email?.toLowerCase() === safe.email.toLowerCase()
      );
      const totalSpent = userOrders.reduce(
        (sum, o) => sum + (o.pricingBreakdown?.totalAmount || 0),
        0
      );
      return {
        ...safe,
        orderCount: userOrders.length,
        totalSpent
      };
    });

    if (q) {
      const lower = q.toLowerCase();
      enriched = enriched.filter((u) =>
        (u.name + ' ' + u.email + ' ' + (u.phone || '') + ' ' + (u.address?.area || ''))
          .toLowerCase()
          .includes(lower)
      );
    }

    res.json({
      success: true,
      count: enriched.length,
      data: enriched
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH /api/admin/customers/:id - Update customer active status or details
app.patch('/api/admin/customers/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive, role, name, phone } = req.body;

    if (isMongoConnected) {
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      if (isActive !== undefined) user.isActive = Boolean(isActive);
      if (role && ['Customer', 'Admin'].includes(role)) user.role = role;
      if (name) user.name = name.trim();
      if (phone !== undefined) user.phone = phone;
      await user.save();
      return res.json({ success: true, data: sanitizeUser(user) });
    }

    const user = inMemoryUsers.find((u) => u.id === id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (isActive !== undefined) user.isActive = Boolean(isActive);
    if (role && ['Customer', 'Admin'].includes(role)) user.role = role;
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone;

    return res.json({ success: true, data: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/admin/customers/:id - Remove customer record (prevents deleting self)
app.delete('/api/admin/customers/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete the currently authenticated Admin account.'
      });
    }

    if (isMongoConnected) {
      const deleted = await User.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ success: false, message: 'User not found' });
      return res.json({ success: true, message: 'Customer record deleted.' });
    }

    const before = inMemoryUsers.length;
    inMemoryUsers = inMemoryUsers.filter((u) => u.id !== id);
    if (inMemoryUsers.length === before) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.json({ success: true, message: 'Customer record deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`BakerNest API Server running on http://localhost:${PORT} [${NODE_ENV}]`);
});
