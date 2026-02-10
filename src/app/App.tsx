import React, { useState } from 'react';
import { AuthProvider, useAuth } from './components/auth-provider';
import { AuthScreen } from './components/auth-screen';
import { HomeScreen } from './components/home-screen';
import { CategoryScreen } from './components/category-screen';
import { VendorDetailScreen } from './components/vendor-detail-screen';
import { CheckoutScreen } from './components/checkout-screen';
import { OrdersScreen } from './components/orders-screen';
import { ProfileScreen } from './components/profile-screen';
import { MapScreen } from './components/map-screen';
import { PlusModal } from './components/plus-modal';
import { OrderTrackingScreen } from './components/order-tracking-screen';
import { GamesScreen } from './components/games-screen';
import { BottomNav } from './components/bottom-nav';
import { Toaster } from 'sonner';

type View = 
  | { type: 'home' }
  | { type: 'categories' }
  | { type: 'category'; category: string }
  | { type: 'vendor'; vendor: any }
  | { type: 'checkout'; orderData: any }
  | { type: 'map' }
  | { type: 'orders' }
  | { type: 'profile' }
  | { type: 'order-tracking'; orderId: string }
  | { type: 'games' };

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [view, setView] = useState<View>({ type: 'home' });
  const [isPlusModalOpen, setIsPlusModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-600 to-purple-600">
        <div className="text-white text-center">
          <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    
    switch (tab) {
      case 'home':
        setView({ type: 'home' });
        break;
      case 'categories':
        setView({ type: 'categories' });
        break;
      case 'map':
        setView({ type: 'map' });
        break;
      case 'orders':
        setView({ type: 'orders' });
        break;
      case 'profile':
        setView({ type: 'profile' });
        break;
    }
  };

  const handleCategorySelect = (category: string) => {
    setView({ type: 'category', category });
  };

  const handleVendorSelect = (vendor: any) => {
    setView({ type: 'vendor', vendor });
  };

  const handleCheckout = (orderData: any) => {
    setView({ type: 'checkout', orderData });
  };

  const handleOrderSuccess = (orderId: string) => {
    setActiveTab('orders');
    setView({ type: 'orders' });
  };

  const handleOrderTracking = (orderId: string) => {
    setView({ type: 'order-tracking', orderId });
  };

  const handleGames = () => {
    setView({ type: 'games' });
  };

  const renderView = () => {
    switch (view.type) {
      case 'home':
        return (
          <HomeScreen 
            onCategorySelect={handleCategorySelect}
            onPlusClick={() => setIsPlusModalOpen(true)}
            onGamesClick={handleGames}
          />
        );
      
      case 'categories':
        return (
          <div className="pb-24 px-4 pt-6">
            <h1 className="text-2xl font-bold mb-6">All Categories</h1>
            <div className="grid gap-3">
              {[
                { id: 'restaurant', name: 'Restaurants' },
                { id: 'pharmacy', name: 'Pharmacies' },
                { id: 'market', name: 'Markets' },
                { id: 'florist', name: 'Florists' },
                { id: 'carrier', name: 'Send Package' },
                { id: 'taxi', name: 'Taxi' },
                { id: 'services', name: 'Services' },
                { id: 'cards', name: 'Cards & Recharge' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  className="bg-white p-4 rounded-2xl shadow-md hover:shadow-lg transition-all text-left font-semibold"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        );

      case 'category':
        return (
          <CategoryScreen
            category={view.category}
            onBack={() => setView({ type: 'home' })}
            onVendorSelect={handleVendorSelect}
          />
        );

      case 'vendor':
        return (
          <VendorDetailScreen
            vendor={view.vendor}
            onBack={() => setView({ type: 'category', category: view.vendor.category })}
            onCheckout={handleCheckout}
          />
        );

      case 'checkout':
        return (
          <CheckoutScreen
            orderData={view.orderData}
            onBack={() => setView({ type: 'vendor', vendor: view.orderData.vendor })}
            onSuccess={handleOrderSuccess}
          />
        );

      case 'map':
        return <MapScreen />;

      case 'orders':
        return (
          <OrdersScreen
            onOrderClick={(order) => {
              // Could navigate to order detail view
              console.log('Order clicked:', order);
              handleOrderTracking(order.id);
            }}
          />
        );

      case 'profile':
        return (
          <ProfileScreen
            onPlusClick={() => setIsPlusModalOpen(true)}
          />
        );

      case 'order-tracking':
        return (
          <OrderTrackingScreen
            orderId={view.orderId}
            onBack={() => setView({ type: 'orders' })}
          />
        );

      case 'games':
        return (
          <GamesScreen
            onBack={() => setView({ type: 'home' })}
          />
        );

      default:
        return <HomeScreen onCategorySelect={handleCategorySelect} onPlusClick={() => setIsPlusModalOpen(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto bg-white min-h-screen shadow-2xl">
        {renderView()}
        <BottomNav
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onGames={handleGames}
        />
      </div>

      <PlusModal
        isOpen={isPlusModalOpen}
        onClose={() => setIsPlusModalOpen(false)}
      />

      <Toaster 
        position="top-center" 
        richColors 
        closeButton
        toastOptions={{
          className: 'rounded-xl',
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}