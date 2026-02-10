import React, { useState } from 'react';
import { ArrowLeft, Star, Clock, DollarSign, Plus, Minus, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';

interface VendorDetailScreenProps {
  vendor: any;
  onBack: () => void;
  onCheckout: (cart: any[]) => void;
}

// Sample menu items
const SAMPLE_ITEMS = {
  restaurant: [
    { id: 1, name: 'Masgouf (Grilled Fish)', price: 15000, description: 'Traditional Iraqi grilled fish', image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400' },
    { id: 2, name: 'Dolma', price: 8000, description: 'Stuffed grape leaves', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400' },
    { id: 3, name: 'Kebab Platter', price: 12000, description: 'Mixed grilled meats', image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400' },
    { id: 4, name: 'Biryani Rice', price: 10000, description: 'Spiced rice with chicken', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400' },
  ],
  pharmacy: [
    { id: 1, name: 'Pain Relief', price: 5000, description: 'Effective pain medication', image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400' },
    { id: 2, name: 'Vitamins Pack', price: 8000, description: 'Complete daily vitamins', image: 'https://images.unsplash.com/photo-1550572017-4eda2e8b8b5f?w=400' },
    { id: 3, name: 'First Aid Kit', price: 12000, description: 'Complete first aid supplies', image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=400' },
  ],
  market: [
    { id: 1, name: 'Fresh Vegetables', price: 6000, description: 'Assorted fresh vegetables', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400' },
    { id: 2, name: 'Fruits Basket', price: 10000, description: 'Seasonal fresh fruits', image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400' },
    { id: 3, name: 'Dairy Products', price: 8000, description: 'Milk, cheese, yogurt', image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400' },
  ],
};

export function VendorDetailScreen({ vendor, onBack, onCheckout }: VendorDetailScreenProps) {
  const [cart, setCart] = useState<Record<number, number>>({});

  const items = SAMPLE_ITEMS[vendor.category as keyof typeof SAMPLE_ITEMS] || SAMPLE_ITEMS.restaurant;

  const updateCart = (itemId: number, delta: number) => {
    setCart((prev) => {
      const newCount = (prev[itemId] || 0) + delta;
      if (newCount <= 0) {
        const { [itemId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [itemId]: newCount };
    });
  };

  const cartItems = items.filter((item) => cart[item.id] > 0);
  const total = cartItems.reduce((sum, item) => sum + item.price * cart[item.id], 0);
  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0);

  const handleCheckout = () => {
    if (cartCount === 0) {
      toast.error('Please add items to cart');
      return;
    }

    const checkoutData = {
      vendor,
      items: cartItems.map(item => ({
        ...item,
        quantity: cart[item.id]
      })),
      subtotal: total,
      deliveryFee: vendor.deliveryFee,
      total: total + vendor.deliveryFee
    };

    onCheckout(checkoutData);
  };

  return (
    <div className="pb-24">
      {/* Header Image */}
      <div className="relative h-64">
        <img
          src={vendor.image}
          alt={vendor.name}
          className="w-full h-full object-cover"
        />
        <button
          onClick={onBack}
          className="absolute top-4 left-4 p-2 rounded-xl bg-white/95 backdrop-blur shadow-lg hover:bg-white transition"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-xl">
            <h1 className="text-2xl font-bold mb-2">{vendor.name}</h1>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="font-semibold">{vendor.rating}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-gray-500" />
                <span>{vendor.deliveryTime}</span>
              </div>
              <div className="flex items-center gap-1">
                <DollarSign className="w-4 h-4 text-gray-500" />
                <span>{vendor.deliveryFee} IQD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="px-4 pt-6">
        <h2 className="text-xl font-bold mb-4">Menu</h2>
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl shadow-md overflow-hidden"
            >
              <div className="flex gap-4 p-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 object-cover rounded-xl"
                />
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{item.name}</h3>
                  <p className="text-sm text-gray-500 mb-2">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-600">{item.price} IQD</span>
                    {cart[item.id] ? (
                      <div className="flex items-center gap-3 bg-blue-50 rounded-xl px-3 py-1">
                        <button
                          onClick={() => updateCart(item.id, -1)}
                          className="p-1 hover:bg-blue-100 rounded-lg transition"
                        >
                          <Minus className="w-4 h-4 text-blue-600" />
                        </button>
                        <span className="font-semibold min-w-[20px] text-center">
                          {cart[item.id]}
                        </span>
                        <button
                          onClick={() => updateCart(item.id, 1)}
                          className="p-1 hover:bg-blue-100 rounded-lg transition"
                        >
                          <Plus className="w-4 h-4 text-blue-600" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => updateCart(item.id, 1)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Checkout Button */}
      {cartCount > 0 && (
        <div className="fixed bottom-20 left-0 right-0 px-4 z-40">
          <button
            onClick={handleCheckout}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-2xl shadow-2xl hover:shadow-3xl transition-all hover:scale-105 flex items-center justify-between px-6"
          >
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              <span className="font-semibold">{cartCount} items</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg">{total + vendor.deliveryFee} IQD</span>
              <span className="text-sm opacity-80">Checkout</span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
