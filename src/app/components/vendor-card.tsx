import React from 'react';
import { Star, Clock, DollarSign } from 'lucide-react';

interface VendorCardProps {
  vendor: {
    id: string;
    name: string;
    category: string;
    rating: number;
    deliveryTime: string;
    deliveryFee: number;
    image: string;
    cuisine?: string;
  };
  onClick: () => void;
}

export function VendorCard({ vendor, onClick }: VendorCardProps) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 w-full"
    >
      <div className="relative h-48">
        <img
          src={vendor.image}
          alt={vendor.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <span className="font-semibold text-sm">{vendor.rating}</span>
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="font-bold text-lg mb-1">{vendor.name}</h3>
        {vendor.cuisine && (
          <p className="text-gray-500 text-sm mb-3">{vendor.cuisine}</p>
        )}
        
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{vendor.deliveryTime}</span>
          </div>
          <div className="flex items-center gap-1">
            <DollarSign className="w-4 h-4" />
            <span>{vendor.deliveryFee} IQD</span>
          </div>
        </div>
      </div>
    </button>
  );
}
