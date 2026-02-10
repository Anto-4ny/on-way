import React, { useState, useEffect } from 'react';
import { VendorCard } from './vendor-card';
import { apiCall } from '../../utils/supabase-client';
import { ArrowLeft, Search, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface CategoryScreenProps {
  category: string;
  onBack: () => void;
  onVendorSelect: (vendor: any) => void;
}

export function CategoryScreen({ category, onBack, onVendorSelect }: CategoryScreenProps) {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadVendors();
  }, [category]);

  const loadVendors = async () => {
    try {
      setLoading(true);
      const data = await apiCall(`/vendors/${category}`);
      setVendors(data.vendors);
    } catch (error: any) {
      toast.error('Failed to load vendors');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredVendors = vendors.filter((vendor) =>
    vendor.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categoryTitles: Record<string, string> = {
    restaurant: 'Restaurants',
    pharmacy: 'Pharmacies',
    market: 'Markets',
    florist: 'Florists',
    carrier: 'Send Package',
    taxi: 'Book a Taxi',
    services: 'Services',
    cards: 'Cards & Recharge',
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
        <h1 className="text-2xl font-bold">{categoryTitles[category]}</h1>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vendors..."
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : filteredVendors.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500">No vendors found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredVendors.map((vendor) => (
            <VendorCard
              key={vendor.id}
              vendor={vendor}
              onClick={() => onVendorSelect(vendor)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
