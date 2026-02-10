import React, { useState } from 'react';
import { Crown, Check, Wallet, Banknote, X, Loader2 } from 'lucide-react';
import { useAuth } from './auth-provider';
import { apiCall } from '../../utils/supabase-client';
import { toast } from 'sonner';

interface PlusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PlusModal({ isOpen, onClose }: PlusModalProps) {
  const { profile, refreshProfile } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'cash'>('wallet');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const benefits = [
    'Reduced delivery fees',
    'Priority customer support',
    'Exclusive offers & discounts',
    'Early access to new features',
    '500 bonus coins on signup',
    'Special Plus+ badge',
  ];

  const handleUpgrade = async () => {
    if (paymentMethod === 'wallet' && (profile?.walletBalance || 0) < 5000) {
      toast.error('Insufficient wallet balance');
      return;
    }

    setLoading(true);
    try {
      await apiCall('/plus/upgrade', {
        method: 'POST',
        body: JSON.stringify({ paymentMethod }),
      });
      await refreshProfile();
      toast.success('Welcome to Plus+! 🎉');
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to upgrade');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-br from-yellow-400 via-yellow-500 to-orange-500 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 rounded-full hover:bg-white/30 transition"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
              <Crown className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-3xl font-bold">Plus+</h2>
              <p className="text-white/90">Premium Membership</p>
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-5xl font-bold mb-2">5000 IQD</div>
            <div className="text-white/90">per month</div>
          </div>
        </div>

        {/* Benefits */}
        <div className="p-6">
          <h3 className="font-semibold text-lg mb-4">What you get:</h3>
          <div className="space-y-3 mb-6">
            {benefits.map((benefit, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-gray-700">{benefit}</span>
              </div>
            ))}
          </div>

          {/* Payment Method */}
          <div className="mb-6">
            <h4 className="font-semibold mb-3">Payment Method</h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPaymentMethod('wallet')}
                className={`py-4 rounded-xl font-medium transition flex flex-col items-center gap-2 ${
                  paymentMethod === 'wallet'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Wallet className="w-6 h-6" />
                <span>Wallet</span>
                <span className="text-xs">
                  {profile?.walletBalance || 0} IQD
                </span>
              </button>
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`py-4 rounded-xl font-medium transition flex flex-col items-center gap-2 ${
                  paymentMethod === 'cash'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Banknote className="w-6 h-6" />
                <span>Cash</span>
              </button>
            </div>
          </div>

          {/* Upgrade Button */}
          <button
            onClick={handleUpgrade}
            disabled={loading}
            className="w-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500 text-white py-4 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Crown className="w-5 h-5" />
                Upgrade to Plus+
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
