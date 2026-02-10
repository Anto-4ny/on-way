import React, { useState } from 'react';
import { useAuth } from './auth-provider';
import { Wallet, Zap, Crown, User, LogOut, Plus, Send, History } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { apiCall } from '../../utils/supabase-client';
import { toast } from 'sonner';

interface ProfileScreenProps {
  onPlusClick: () => void;
}

export function ProfileScreen({ onPlusClick }: ProfileScreenProps) {
  const { profile, refreshProfile, signOut } = useAuth();
  const [addAmount, setAddAmount] = useState('');
  const [transferEmail, setTransferEmail] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddFunds = async () => {
    const amount = parseFloat(addAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      await apiCall('/wallet/add-funds', {
        method: 'POST',
        body: JSON.stringify({ amount }),
      });
      await refreshProfile();
      toast.success('Funds added successfully!');
      setAddAmount('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add funds');
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async () => {
    const amount = parseFloat(transferAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!transferEmail) {
      toast.error('Please enter recipient email');
      return;
    }

    setLoading(true);
    try {
      await apiCall('/wallet/transfer', {
        method: 'POST',
        body: JSON.stringify({ recipientEmail: transferEmail, amount }),
      });
      await refreshProfile();
      toast.success('Transfer successful!');
      setTransferEmail('');
      setTransferAmount('');
    } catch (error: any) {
      toast.error(error.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  return (
    <div className="pb-24 px-4 pt-6">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-6 text-white shadow-xl mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{profile?.name}</h2>
            <p className="text-blue-100">{profile?.email}</p>
            <p className="text-sm text-blue-200 capitalize mt-1">{profile?.userType}</p>
          </div>
        </div>

        {profile?.isPlusUser && (
          <div className="bg-white/20 backdrop-blur rounded-xl p-3 flex items-center gap-2">
            <Crown className="w-5 h-5" />
            <span className="font-semibold">Plus+ Member</span>
          </div>
        )}
      </div>

      {/* Wallet Section */}
      <div className="bg-white rounded-2xl shadow-md p-6 mb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Wallet className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-semibold">Wallet</h3>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">
              {profile?.walletBalance || 0} IQD
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <button className="bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition flex items-center justify-center gap-2 font-medium">
                <Plus className="w-5 h-5" />
                Add Funds
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Funds to Wallet</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <input
                  type="number"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  placeholder="Enter amount (IQD)"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <button
                  onClick={handleAddFunds}
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Add Funds'}
                </button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger asChild>
              <button className="bg-purple-600 text-white py-3 rounded-xl hover:bg-purple-700 transition flex items-center justify-center gap-2 font-medium">
                <Send className="w-5 h-5" />
                Transfer
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Transfer Funds</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <input
                  type="email"
                  value={transferEmail}
                  onChange={(e) => setTransferEmail(e.target.value)}
                  placeholder="Recipient email"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <input
                  type="number"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  placeholder="Amount (IQD)"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <button
                  onClick={handleTransfer}
                  disabled={loading}
                  className="w-full bg-purple-600 text-white py-3 rounded-xl hover:bg-purple-700 transition disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Transfer Funds'}
                </button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Coins Section */}
      <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl shadow-md p-6 mb-4 text-white">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6 fill-white" />
            <h3 className="text-lg font-semibold">Reward Coins</h3>
          </div>
          <div className="text-3xl font-bold">{profile?.coins || 0}</div>
        </div>
        <p className="text-sm text-white/80">
          Earn coins from orders, games, and promotions. Use them for discounts!
        </p>
      </div>

      {/* Plus+ Upgrade */}
      {!profile?.isPlusUser && (
        <button
          onClick={onPlusClick}
          className="w-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500 text-white p-5 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:scale-105 flex items-center justify-between mb-4"
        >
          <div className="flex items-center gap-3">
            <Crown className="w-6 h-6" />
            <div className="text-left">
              <div className="font-bold">Upgrade to Plus+</div>
              <div className="text-sm opacity-90">Exclusive benefits await</div>
            </div>
          </div>
          <div className="bg-white/20 px-4 py-2 rounded-xl font-semibold">
            5000 IQD
          </div>
        </button>
      )}

      {/* Sign Out */}
      <button
        onClick={handleSignOut}
        className="w-full bg-red-50 text-red-600 py-4 rounded-2xl hover:bg-red-100 transition flex items-center justify-center gap-2 font-medium"
      >
        <LogOut className="w-5 h-5" />
        Sign Out
      </button>
    </div>
  );
}
