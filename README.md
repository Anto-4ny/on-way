# Global Super Commerce & Logistics App

A comprehensive super app platform for commerce, logistics, payments, and social engagement built with React, Tailwind CSS, and Supabase.

## 🚀 Features

### Core Modules

#### 1. **Multi-Category Commerce**
- **Restaurant** - Order meals with instant or scheduled delivery
- **Pharmacy** - Healthcare products and prescriptions
- **Market** - Fresh groceries and daily essentials
- **Florist** - Flowers and gift delivery
- **Carrier** - Send packages from point A to B
- **Taxi** - Book rides with real-time tracking
- **Services** - Home repairs and professional services
- **Cards & Recharge** - Mobile top-ups and digital cards

#### 2. **Wallet System**
- Iraqi Dinar (IQD) digital wallet
- Add funds securely
- Peer-to-peer transfers
- Transaction history
- Payment options: Wallet or Cash on Delivery

#### 3. **Reward Coins System**
- Earn coins from orders, games, and promotions
- Use coins for discounts (up to 20% of order)
- 1 coin = 0.001 IQD
- Daily streak rewards

#### 4. **Plus+ Membership**
- Premium subscription at 5000 IQD/month
- Reduced delivery fees
- Exclusive offers and discounts
- Priority support
- 500 bonus coins on signup
- Special Plus+ badge

#### 5. **Real-Time Order Tracking**
- Live driver location on map
- Order status updates
- Estimated delivery time
- Direct communication with driver
- Push notifications

#### 6. **Interactive Map**
- Google Maps integration
- View nearby vendors
- Active driver locations
- Real-time navigation

#### 7. **Games & Engagement**
- Tap Challenge mini-game
- Earn coins by playing
- Daily streak system
- Leaderboards (coming soon)

#### 8. **User Roles**
- **Customer** - Browse, order, track, pay
- **Driver** - Accept jobs, deliver, earn
- **Vendor** - Manage products, fulfill orders
- **Admin** - Platform management (backend)

## 🛠️ Tech Stack

### Frontend
- React 18.3.1
- TypeScript
- Tailwind CSS v4
- Lucide React (icons)
- Motion (animations)
- Sonner (toast notifications)
- Radix UI (components)

### Backend
- Supabase (Database & Auth)
- Supabase Edge Functions (API)
- Key-Value Store for data persistence
- Real-time subscriptions

### Maps
- Google Maps JavaScript API
- @googlemaps/js-api-loader

## 🎨 Design

- **Premium & Luxurious** - Gradient-based UI with glassmorphism
- **Color Palette** - Blue, purple, yellow/orange accents, black, white
- **Responsive** - Mobile-first, desktop-optimized
- **Smooth Animations** - Motion transitions and micro-interactions
- **Dark Mode Ready** - Theme system in place

## 🔧 Setup

### Prerequisites
1. Node.js 18+
2. Supabase account
3. Google Maps API key

### Installation

1. **Install dependencies**
```bash
npm install
```

2. **Configure Google Maps**
Create a `.env` file:
```env
VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
```

Get your API key from [Google Cloud Console](https://console.cloud.google.com/google/maps-apis)

3. **Run development server**
```bash
npm run dev
```

## 📱 User Flows

### Customer Flow
1. **Sign Up/Login** → Choose customer account
2. **Browse Categories** → Select service type
3. **Choose Vendor** → View menu/products
4. **Add to Cart** → Select items and quantities
5. **Checkout** → Choose delivery type, payment method, use coins
6. **Track Order** → Real-time updates and driver location
7. **Complete & Review** → Rate experience

### Order Types
- **Instant Delivery** - ASAP delivery
- **Scheduled** - Set specific date/time
- **Group Order** - Multiple users (coming soon)

### Payment Methods
- **Wallet** - Use IQD balance
- **Cash** - Pay on delivery
- **Coins** - Partial payment with reward coins

## 🎮 Mini Games

### Tap Challenge
- 30-second gameplay
- Tap the glowing square
- Score points to earn coins
- 10 points = 1 coin (min 100 score)

## 🔐 Security

- Email/password authentication via Supabase
- JWT-based sessions
- Service role key protected (server-side only)
- Auto-confirmed emails (email server not configured)
- Secure API routes with middleware

## 📊 Data Structure

### Key-Value Store Schema
- `user:{userId}` - User profiles
- `vendor:{category}:{vendorId}` - Vendor data
- `order:{timestamp}:{userId}` - Orders
- `tx:{timestamp}:{userId}` - Transactions
- `msg:{conversationId}:{timestamp}` - Chat messages
- `driver:location:{userId}` - Driver GPS data

## 🚀 Deployment

The app is configured for deployment on Figma Make. The backend automatically deploys to Supabase Edge Functions.

## 📝 Environment Variables

```env
# Google Maps (Frontend)
VITE_GOOGLE_MAPS_API_KEY=your_key

# Supabase (Auto-configured by Figma Make)
SUPABASE_URL=auto
SUPABASE_ANON_KEY=auto
SUPABASE_SERVICE_ROLE_KEY=auto
```

## 🎯 MVP Features Completed

✅ Authentication (Sign Up/Login)  
✅ 8 Service Categories  
✅ Vendor Browsing & Ordering  
✅ Shopping Cart & Checkout  
✅ Wallet & Transactions  
✅ Coins Reward System  
✅ Plus+ Membership  
✅ Order Tracking  
✅ Google Maps Integration  
✅ Mini Games  
✅ Premium UI/UX  

## 🔮 Roadmap

- [ ] Chat between users, drivers, vendors
- [ ] Social feed and posts
- [ ] Driver mode interface
- [ ] Vendor dashboard
- [ ] Push notifications
- [ ] Multi-currency support
- [ ] International shipping
- [ ] AI recommendations
- [ ] Advanced analytics

## 📄 License

This is a demo/MVP application built for Figma Make.

## 🤝 Support

For issues or questions:
1. Check the console for error messages
2. Ensure Google Maps API key is configured
3. Verify Supabase connection
4. Review seed data endpoint status

---

