# 🍰 BakerNest — Artisan Home Bakery Marketplace

A full-stack Progressive Web Application (PWA) connecting home-based artisan bakers with customers looking for handcrafted celebration cakes, role-based access control, Instant UPI / COD checkout, and administrative operations.

---

## 🎨 Visual Theme ("Fudge Brownie & Warm Cream")

- **Primary Dark Base**: Rich Fudge Brownie (`#1E0F0B` and `#2A1610`) for page backgrounds, section wrappers, and card surfaces.
- **Card Borders & Dividers**: Milk Chocolate (`#3B1F17` and `#542E23`).
- **Typography & Highlights**: Warm Whipped Cream (`#FFF8F6` and `#FAF0E6`) with `Playfair Display` headings and `Plus Jakarta Sans` UI text.
- **Action Accents**: Deep Caramel (`#D96B43`) and Rose Velvet (`#E86A8D`) for primary buttons and status badges.
- **Glassmorphism**: `backdrop-blur-md` translucent dark surfaces with `rounded-2xl` corners.

---

## 🏗 Project Architecture

```text
BakerNest/
├── client/                         # React 18 + Vite + Tailwind CSS PWA
│   ├── public/
│   │   ├── manifest.webmanifest    # PWA manifest
│   │   ├── sw.js                   # Offline cache service worker
│   │   └── icons/                  # Vector app icons
│   └── src/
│       ├── context/
│       │   ├── AuthContext.jsx     # JWT session, login, signup, Google OAuth, role flags
│       │   └── CartContext.jsx     # Active cake configuration & PWA install state
│       ├── components/
│       │   ├── Navbar.jsx          # Dynamic role-based navigation header
│       │   └── Footer.jsx          # Kitchen policies & quick links
│       ├── pages/
│       │   ├── HomePage.jsx        # Discover nearby home bakers & categories
│       │   ├── SearchPage.jsx      # Filterable artisan cake catalog
│       │   ├── CustomizerPage.jsx  # 5-step custom cake builder
│       │   ├── CheckoutPage.jsx    # Instant UPI & COD checkout + no-cancel lock
│       │   ├── ProfileTrackerPage.jsx # Customer order history & 5-stage live tracker
│       │   ├── AuthPage.jsx        # Email/Password login, Signup & Continue with Google
│       │   └── AdminPage.jsx       # Protected Admin Portal (Orders, Customers, CSV, Bulk Delete)
│       ├── App.jsx                 # Client router with /admin role guard
│       └── index.css
├── server/                         # Node.js + Express + Mongoose API
│   ├── src/
│   │   ├── controllers/
│   │   │   └── authController.js   # Signup, Login, Google OAuth, Profile handlers
│   │   ├── middleware/
│   │   │   └── auth.js             # JWT verification (protect) & Admin guard (requireAdmin)
│   │   ├── models/
│   │   │   ├── User.js             # User schema with Customer/Admin role enum
│   │   │   ├── Baker.js            # Home baker schema with 2dsphere geo-index
│   │   │   └── Order.js            # Order schema with immutable cancellationAllowed: false
│   │   ├── data/
│   │   │   └── seedData.js         # Seed bakers, orders & demo User/Admin accounts
│   │   └── server.js               # Express entry point with dotenv
│   ├── .env.example
│   └── .gitignore
└── package.json
```

---

## 📋 Prerequisites

- **Node.js** `v18+` (tested on `v22.18.0`)
- **npm** `v9+`
- **MongoDB** (Local MongoDB or MongoDB Atlas URI; includes an automatic in-memory fallback store if MongoDB is unreachable during local development)

---

## 🔑 Environment Setup

1. Copy the template environment file into `server/.env`:
   ```bash
   cp server/.env.example server/.env
   ```

2. Update `server/.env` with your values:
   ```ini
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000
   MONGODB_URI=mongodb://localhost:27017/bakernest
   JWT_SECRET=replace_with_a_strong_random_jwt_secret
   GOOGLE_CLIENT_ID=
   ```

---

## 🚀 Installation, Build & Start Commands

### 1. Install Dependencies
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Start Development Servers
Run backend and frontend in separate terminals (or via root workspace scripts):

```bash
# Terminal 1 — Express API Server (http://localhost:5000)
npm run dev:server
# or: cd server && npm run dev

# Terminal 2 — React Vite Frontend (http://localhost:3000)
npm run dev:client
# or: cd client && npm run dev
```

### 3. Production Build (Frontend)
```bash
cd client
npm run build
```

---

## 🔐 Role-Based Authentication & Demo Accounts

BakerNest supports **Email/Password Sign In**, **User Signup**, and **Continue with Google** (OAuth):

- **Dynamic Navigation**:
  - **Customer / Guest View**: Displays `Discover`, `Catalog`, `My Orders`, `Checkout`, and `Sign In` / `Profile`.
  - **Admin View**: Displays `Admin Portal` in the navigation header **only** when `user.role === 'Admin'`.
- **Protected `/admin` Route**:
  - Frontend redirects non-admin users to `/` with an unauthorized alert.
  - Backend protects all `/api/admin/*` routes with `protect` (JWT verification) + `requireAdmin` (`403 Forbidden` for non-admins).

### Seeded Demo Credentials
- **Admin**: `admin@bakernest.in` / `Admin@123`
- **Customer**: `rhea.sen@gmail.com` / `Baker@123`

---

## 🗄 Database Schemas (`server/src/models/`)

### 1. `User` (`User.js`)
- `name`, `email` (unique, lowercase), `password` (`select: false`, bcrypt-hashed)
- `role`: `{ type: String, enum: ['Customer', 'Admin'], default: 'Customer' }`
- `authProvider`: `'local' | 'google'`, `googleId`, `avatar`, `phone`, `address`, `isActive`

### 2. `Baker` (`Baker.js`)
- `name`, `brandName`, `rating`, `reviewCount`, `specialties`, `isPureEgglessKitchen`
- `leadTimeHours`, `dailyCapacity`, `bookedSlots`
- `location`: GeoJSON `Point` with `2dsphere` index for distance sorting
- `pricing`: base per-kg rate and dietary surcharges (eggless, vegan, sugar-free)

### 3. `Order` (`Order.js`)
- `orderId` (unique), `userId`, embedded `customer`, `baker`, `cakeDetails`, `pricingBreakdown`
- `deliveryDate`, `deliverySlot`
- `payment`: supports **`UPI`** (`GPay`, `PhonePe`, `Paytm`) and **`COD`** (Cash on Delivery) only
- `status`: `'Order Confirmed' | 'Baking' | 'Decorating' | 'Out for Delivery' | 'Delivered'`
- **Strict Zero-Cancellation Engine**: `cancellationAllowed: { type: Boolean, default: false, immutable: true }` enforced by schema immutability and Mongoose `pre('save')` / `pre('findOneAndUpdate')` hooks.

---

## 🛠 Admin Control Panel (`/admin`)

- **Order Management Grid**: Live incoming orders with UPI/COD payment badges and stage progression dropdowns.
- **Customer Data Management**: Searchable view of registered customer profiles with auth provider badges, order counts, total spend, account activation/suspension, and record removal.
- **Date Range Filter & CSV/Excel Export**: Start Date / End Date range pickers with authenticated one-click CSV export (`/api/admin/orders/export-csv`).
- **Bulk Range Deletion**: Modal-confirmed deletion of historical orders within selected date boundaries requiring explicit `PERMANENTLY DELETE` confirmation.
