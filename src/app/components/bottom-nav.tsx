import React from 'react';
import { Home, Grid3x3, Map, ShoppingBag, User, Gamepad2 } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  userType?: 'customer' | 'driver' | 'vendor';
  onGames?: () => void;
}

export function BottomNav({ activeTab, onTabChange, userType = 'customer', onGames }: BottomNavProps) {
  const customerTabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'categories', icon: Grid3x3, label: 'Categories' },
    { id: 'map', icon: Map, label: 'Map' },
    { id: 'orders', icon: ShoppingBag, label: 'Orders' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  const driverTabs = [
    { id: 'jobs', icon: Home, label: 'Jobs' },
    { id: 'map', icon: Map, label: 'Map' },
    { id: 'orders', icon: ShoppingBag, label: 'Orders' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  const tabs = userType === 'driver' ? driverTabs : customerTabs;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-gray-200 z-50">
      <div className="max-w-lg mx-auto px-4 py-2">
        <div className="flex justify-around items-center relative">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
                  isActive
                    ? 'text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className={`w-6 h-6 ${isActive ? 'scale-110' : ''} transition-transform`} />
                <span className="text-xs mt-1 font-medium">{tab.label}</span>
              </button>
            );
          })}
          
          {/* Floating Games Button */}
          {onGames && (
            <button
              onClick={onGames}
              className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gradient-to-br from-purple-500 to-pink-500 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform"
            >
              <Gamepad2 className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}