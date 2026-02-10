import React, { useState, useEffect } from 'react';
import { useAuth } from './auth-provider';
import { CategoryCard } from './category-card';
import { Utensils, Pill, ShoppingCart, Flower, Package, Car, Wrench, CreditCard, Crown, Zap, Gamepad2 } from 'lucide-react';
import { apiCall } from '../../utils/supabase-client';

interface HomeScreenProps {
  onCategorySelect: (category: string) => void;
  onPlusClick: () => void;
  onGamesClick?: () => void;
}

export function HomeScreen({ onCategorySelect, onPlusClick, onGamesClick }: HomeScreenProps) {
  const { profile } = useAuth();
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    // Seed initial data
    const seedData = async () => {
      try {
        await apiCall('/seed', { method: 'POST' });
        setSeeded(true);
      } catch (error) {
        console.error('Seed error:', error);
      }
    };

    if (!seeded) {
      seedData();
    }
  }, [seeded]);

  const categories = [
    {
      id: 'restaurant',
      icon: Utensils,
      title: 'Restaurant',
      description: 'Order delicious meals',
      gradient: 'from-orange-500 to-red-600',
      image: 'https://images.unsplash.com/photo-1680946496238-5272d3c407fc?w=800',
    },
    {
      id: 'pharmacy',
      icon: Pill,
      title: 'Pharmacy',
      description: 'Health & wellness',
      gradient: 'from-green-500 to-emerald-600',
      image: 'https://images.unsplash.com/photo-1763924987904-96c66c099d66?w=800',
    },
    {
      id: 'market',
      icon: ShoppingCart,
      title: 'Market',
      description: 'Fresh groceries',
      gradient: 'from-blue-500 to-cyan-600',
      image: 'https://images.unsplash.com/photo-1610636996379-4d184e2ef20a?w=800',
    },
    {
      id: 'florist',
      icon: Flower,
      title: 'Florist',
      description: 'Beautiful flowers',
      gradient: 'from-pink-500 to-rose-600',
      image: 'https://images.unsplash.com/photo-1701119897887-c98a85a54afe?w=800',
    },
    {
      id: 'carrier',
      icon: Package,
      title: 'Send Package',
      description: 'Deliver anything',
      gradient: 'from-purple-500 to-indigo-600',
      image: 'https://images.unsplash.com/photo-1554620158-d8d5c2f3a27b?w=800',
    },
    {
      id: 'taxi',
      icon: Car,
      title: 'Taxi',
      description: 'Book a ride',
      gradient: 'from-yellow-500 to-orange-600',
      image: 'https://images.unsplash.com/photo-1652270625079-83dd767498db?w=800',
    },
    {
      id: 'services',
      icon: Wrench,
      title: 'Services',
      description: 'Repair & fixing',
      gradient: 'from-gray-700 to-gray-900',
      image: 'https://images.unsplash.com/photo-1513612027093-46da490bbd5b?w=800',
    },
    {
      id: 'cards',
      icon: CreditCard,
      title: 'Cards & Recharge',
      description: 'Mobile & internet',
      gradient: 'from-blue-600 to-purple-700',
      image: 'https://images.unsplash.com/photo-1622534138722-895a7deb9f49?w=800',
    },
  ];

  return (
    <div className="pb-24 px-4 pt-6">
      {/* Header with Plus+ banner */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Welcome back!
            </h1>
            <p className="text-gray-500 mt-1">
              {profile?.name || 'Guest'}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Wallet Balance</div>
            <div className="text-xl font-bold">{profile?.walletBalance || 0} IQD</div>
            <div className="text-sm text-yellow-600 flex items-center gap-1 justify-end">
              <Zap className="w-4 h-4 fill-yellow-600" />
              {profile?.coins || 0} Coins
            </div>
          </div>
        </div>

        {!profile?.isPlusUser && (
          <button
            onClick={onPlusClick}
            className="w-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500 text-white p-4 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:scale-105 flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <Crown className="w-6 h-6" />
              <div className="text-left">
                <div className="font-bold">Upgrade to Plus+</div>
                <div className="text-sm opacity-90">Get exclusive benefits & rewards</div>
              </div>
            </div>
            <div className="bg-white/20 px-4 py-2 rounded-xl font-semibold">
              5000 IQD
            </div>
          </button>
        )}

        {profile?.isPlusUser && (
          <div className="w-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500 text-white p-4 rounded-2xl shadow-lg flex items-center gap-3">
            <Crown className="w-6 h-6" />
            <div>
              <div className="font-bold">Plus+ Member</div>
              <div className="text-sm opacity-90">Enjoy reduced fees & exclusive offers</div>
            </div>
          </div>
        )}
      </div>

      {/* Categories Grid */}
      <div>
        <h2 className="text-xl font-bold mb-4">Categories</h2>
        <div className="grid grid-cols-2 gap-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              {...category}
              onClick={() => onCategorySelect(category.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}