import React, { useState } from 'react';
import { ArrowLeft, Wallet, Banknote, MapPin, Clock, Zap, Loader2 } from 'lucide-react';
import { useAuth } from './auth-provider';
import { apiCall } from '../../utils/supabase-client';
import { toast } from 'sonner';

interface CheckoutScreenProps {
  orderData: any;
  onBack: () => void;
  onSuccess: (orderId: string) => void;
}

export function CheckoutScreen({ orderData, onBack, onSuccess }: CheckoutScreenProps) {
  const { profile, refreshProfile } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'cash'>('wallet');
  const [deliveryType, setDeliveryType] = useState<'instant' | 'scheduled'>('instant');
  const [scheduledTime, setScheduledTime] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [coinsToUse, setCoinsToUse] = useState(0);
  const [loading, setLoading] = useState(false);

  const maxCoinsUsable = Math.min(profile?.coins || 0, Math.floor(orderData.total * 0.2)); // Max 20% of total
  const coinsDiscount = coinsToUse * 0.001; // 1 coin = 0.001 IQD
  const finalTotal = orderData.total - coinsDiscount;

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      toast.error('Please enter delivery address');
      return;
    }

    if (deliveryType === 'scheduled' && !scheduledTime) {
      toast.error('Please select scheduled time');
      return;
    }

    if (paymentMethod === 'wallet' && (profile?.walletBalance || 0) < finalTotal) {
      toast.error('Insufficient wallet balance');
      return;
    }

    setLoading(true);

    try {
      const order = {
        vendorId: orderData.vendor.id,
        vendorName: orderData.vendor.name,
        category: orderData.vendor.category,
        items: orderData.items,
        subtotal: orderData.subtotal,
        deliveryFee: orderData.deliveryFee,
        total: orderData.total,
        finalTotal,
        paymentMethod,
        deliveryType,
        scheduledTime: deliveryType === 'scheduled' ? scheduledTime : null,
        address,
        notes,
        coinsUsed: coinsToUse,
      };

      const response = await apiCall('/orders', {
        method: 'POST',
        body: JSON.stringify(order),
      });

      await refreshProfile();
      toast.success('Order placed successfully!');
      onSuccess(response.order.id);
    } catch (error: any) {
      toast.error(error.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-24 px-4 pt-6">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={onBack}
          className="p-2 rounded-xl hover:bg-gray-100 transition"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-bold">Checkout</h1>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-2xl shadow-md p-4 mb-4">
        <h3 className="font-semibold mb-3">Order Summary</h3>
        <div className="space-y-2 text-sm">
          {orderData.items.map((item: any, idx: number) => (
            <div key={idx} className="flex justify-between">
              <span className="text-gray-600">
                {item.quantity}x {item.name}
              </span>
              <span className="font-medium">{item.price * item.quantity} IQD</span>
            </div>
          ))}
          <div className="border-t pt-2 flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium">{orderData.subtotal} IQD</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Delivery Fee</span>
            <span className="font-medium">{orderData.deliveryFee} IQD</span>
          </div>
          {coinsToUse > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Coins Discount ({coinsToUse} coins)</span>
              <span>-{coinsDiscount.toFixed(3)} IQD</span>
            </div>
          )}
          <div className="border-t pt-2 flex justify-between font-bold text-lg">
            <span>Total</span>
            <span className="text-blue-600">{finalTotal.toFixed(3)} IQD</span>
          </div>
        </div>
      </div>

      {/* Delivery Address */}
      <div className="bg-white rounded-2xl shadow-md p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <MapPin className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold">Delivery Address</h3>
        </div>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter your address"
          className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      {/* Delivery Type */}
      <div className="bg-white rounded-2xl shadow-md p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold">Delivery Type</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <button
            onClick={() => setDeliveryType('instant')}
            className={`py-3 rounded-xl font-medium transition ${
              deliveryType === 'instant'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Instant
          </button>
          <button
            onClick={() => setDeliveryType('scheduled')}
            className={`py-3 rounded-xl font-medium transition ${
              deliveryType === 'scheduled'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Scheduled
          </button>
        </div>
        {deliveryType === 'scheduled' && (
          <input
            type="datetime-local"
            value={scheduledTime}
            onChange={(e) => setScheduledTime(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        )}
      </div>

      {/* Use Coins */}
      {(profile?.coins || 0) > 0 && (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl shadow-md p-4 mb-4 border border-yellow-200">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-5 h-5 text-yellow-600 fill-yellow-600" />
            <h3 className="font-semibold">Use Coins</h3>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max={maxCoinsUsable}
              value={coinsToUse}
              onChange={(e) => setCoinsToUse(parseInt(e.target.value))}
              className="flex-1"
            />
            <span className="font-semibold text-yellow-600 min-w-[80px]">
              {coinsToUse} / {maxCoinsUsable}
            </span>
          </div>
          <p className="text-xs text-gray-600 mt-2">
            You have {profile.coins} coins. Maximum {maxCoinsUsable} coins can be used for this order.
          </p>
        </div>
      )}

      {/* Payment Method */}
      <div className="bg-white rounded-2xl shadow-md p-4 mb-4">
        <h3 className="font-semibold mb-3">Payment Method</h3>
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

      {/* Notes */}
      <div className="bg-white rounded-2xl shadow-md p-4 mb-4">
        <h3 className="font-semibold mb-3">Order Notes (Optional)</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any special instructions?"
          rows={3}
          className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
        />
      </div>

      {/* Place Order Button */}
      <button
        onClick={handlePlaceOrder}
        disabled={loading}
        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Placing Order...
          </>
        ) : (
          <>Place Order - {finalTotal.toFixed(3)} IQD</>
        )}
      </button>
    </div>
  );
}
