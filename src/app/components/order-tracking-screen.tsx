import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Phone, MessageCircle, Package, CheckCircle, Clock } from 'lucide-react';
import { MapComponent } from './map-component';
import { apiCall } from '../../utils/supabase-client';

interface OrderTrackingScreenProps {
  orderId: string;
  onBack: () => void;
}

export function OrderTrackingScreen({ orderId, onBack }: OrderTrackingScreenProps) {
  const [order, setOrder] = useState<any>(null);
  const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    loadOrderDetails();
    
    // Poll for updates every 5 seconds
    const interval = setInterval(loadOrderDetails, 5000);
    return () => clearInterval(interval);
  }, [orderId]);

  const loadOrderDetails = async () => {
    try {
      const orders = await apiCall('/orders');
      const foundOrder = orders.orders.find((o: any) => o.id === orderId);
      setOrder(foundOrder);
      
      // Simulate driver location
      if (foundOrder?.driverId) {
        setDriverLocation({
          lat: 33.3152 + (Math.random() - 0.5) * 0.01,
          lng: 44.3661 + (Math.random() - 0.5) * 0.01,
        });
      }
    } catch (error) {
      console.error('Failed to load order:', error);
    }
  };

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const statusSteps = [
    { id: 'pending', label: 'Order Placed', icon: Package },
    { id: 'confirmed', label: 'Confirmed', icon: CheckCircle },
    { id: 'accepted', label: 'Driver Assigned', icon: Package },
    { id: 'in_transit', label: 'On the Way', icon: Package },
    { id: 'delivered', label: 'Delivered', icon: CheckCircle },
  ];

  const currentStepIndex = statusSteps.findIndex(s => s.id === order.status);

  const markers = [];
  if (driverLocation) {
    markers.push({
      position: driverLocation,
      title: 'Driver',
      type: 'driver' as const,
    });
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-6 text-white">
        <button
          onClick={onBack}
          className="mb-4 p-2 bg-white/20 backdrop-blur rounded-xl hover:bg-white/30 transition"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        
        <h1 className="text-2xl font-bold mb-2">Order Tracking</h1>
        <p className="text-blue-100">Order #{order.id.slice(-8)}</p>
      </div>

      {/* Map */}
      <div className="h-64 relative">
        <MapComponent
          center={driverLocation || { lat: 33.3152, lng: 44.3661 }}
          markers={markers}
          className="h-full"
        />
      </div>

      {/* Status Timeline */}
      <div className="px-4 py-6">
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="font-semibold mb-4">Order Status</h3>
          <div className="space-y-4">
            {statusSteps.map((step, index) => {
              const StepIcon = step.icon;
              const isCompleted = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              
              return (
                <div key={step.id} className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                    isCompleted
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-400'
                  } ${isCurrent ? 'ring-4 ring-green-200' : ''}`}>
                    <StepIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className={`font-medium ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                      {step.label}
                    </div>
                    {isCurrent && (
                      <div className="text-sm text-green-600 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Current status
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Order Details */}
      <div className="px-4 mb-4">
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="font-semibold mb-4">Order Details</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Vendor</span>
              <span className="font-medium">{order.vendorName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Items</span>
              <span className="font-medium">{order.items.length} items</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total</span>
              <span className="font-medium text-blue-600">{order.finalTotal || order.total} IQD</span>
            </div>
            {order.address && (
              <div className="pt-3 border-t">
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-600">{order.address}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contact Actions */}
      {order.driverId && (
        <div className="px-4">
          <div className="bg-white rounded-2xl shadow-md p-4">
            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 bg-blue-50 text-blue-600 py-3 rounded-xl hover:bg-blue-100 transition font-medium">
                <Phone className="w-5 h-5" />
                Call Driver
              </button>
              <button className="flex items-center justify-center gap-2 bg-green-50 text-green-600 py-3 rounded-xl hover:bg-green-100 transition font-medium">
                <MessageCircle className="w-5 h-5" />
                Chat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
