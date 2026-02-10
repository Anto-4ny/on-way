import React, { useState, useEffect } from 'react';
import { MapComponent } from './map-component';
import { apiCall } from '../../utils/supabase-client';
import { Navigation, MapPin } from 'lucide-react';

export function MapScreen() {
  const [center, setCenter] = useState({ lat: 33.3152, lng: 44.3661 });
  const [markers, setMarkers] = useState<any[]>([]);

  useEffect(() => {
    loadMapData();
  }, []);

  const loadMapData = async () => {
    try {
      // Load active drivers
      const driversData = await apiCall('/drivers/active');
      
      // Load vendors
      const categoriesData = await Promise.all([
        apiCall('/vendors/restaurant'),
        apiCall('/vendors/pharmacy'),
        apiCall('/vendors/market'),
      ]);

      const allVendors = categoriesData.flatMap(d => d.vendors);

      const driverMarkers = (driversData.drivers || []).map((driver: any) => ({
        position: { lat: driver.lat, lng: driver.lng },
        title: 'Driver',
        type: 'driver',
      }));

      const vendorMarkers = allVendors
        .filter(v => v.location)
        .map((vendor: any) => ({
          position: vendor.location,
          title: vendor.name,
          type: 'vendor',
        }));

      setMarkers([...driverMarkers, ...vendorMarkers]);
    } catch (error) {
      console.error('Failed to load map data:', error);
    }
  };

  return (
    <div className="pb-24 relative h-screen">
      <MapComponent
        center={center}
        markers={markers}
        className="h-full"
      />
      
      {/* Map Controls */}
      <div className="absolute top-6 left-4 right-4 z-10">
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl p-4">
          <div className="flex items-center gap-3">
            <MapPin className="w-6 h-6 text-blue-600" />
            <div className="flex-1">
              <h3 className="font-semibold">Baghdad, Iraq</h3>
              <p className="text-sm text-gray-500">Explore nearby services</p>
            </div>
            <button className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition">
              <Navigation className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-28 right-4 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl p-4 z-10">
        <h4 className="font-semibold mb-2 text-sm">Map Legend</h4>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span>Active Drivers</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>Vendors</span>
          </div>
        </div>
      </div>
    </div>
  );
}
