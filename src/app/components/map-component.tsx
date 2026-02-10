import React, { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';

interface MapComponentProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  markers?: Array<{
    position: { lat: number; lng: number };
    title: string;
    type?: 'vendor' | 'driver' | 'user';
  }>;
  onLocationSelect?: (location: { lat: number; lng: number }) => void;
  className?: string;
}

export function MapComponent({
  center = { lat: 33.3152, lng: 44.3661 }, // Baghdad
  zoom = 13,
  markers = [],
  onLocationSelect,
  className = '',
}: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [mapMarkers, setMapMarkers] = useState<google.maps.Marker[]>([]);

  useEffect(() => {
    const initMap = async () => {
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'DEMO_KEY';
      if (!apiKey || apiKey === 'DEMO_KEY') {
        console.warn('Google Maps API key not configured. Map functionality will be limited.');
        // Show a demo map placeholder
        if (mapRef.current && !map) {
          mapRef.current.innerHTML = `
            <div class="w-full h-full flex items-center justify-center bg-gray-100 rounded-xl">
              <div class="text-center p-6">
                <p class="text-gray-600 mb-2">Map View</p>
                <p class="text-sm text-gray-500">Configure Google Maps API key to enable interactive map</p>
              </div>
            </div>
          `;
        }
        return;
      }

      const loader = new Loader({
        apiKey,
        version: 'weekly',
      });

      await loader.load();

      if (mapRef.current && !map) {
        const newMap = new google.maps.Map(mapRef.current, {
          center,
          zoom,
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }],
            },
          ],
        });

        setMap(newMap);

        if (onLocationSelect) {
          newMap.addListener('click', (e: google.maps.MapMouseEvent) => {
            if (e.latLng) {
              onLocationSelect({
                lat: e.latLng.lat(),
                lng: e.latLng.lng(),
              });
            }
          });
        }
      }
    };

    initMap();
  }, []);

  useEffect(() => {
    if (!map) return;

    // Clear existing markers
    mapMarkers.forEach(marker => marker.setMap(null));

    // Add new markers
    const newMarkers = markers.map(marker => {
      const icon = {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: marker.type === 'driver' ? '#3b82f6' : marker.type === 'vendor' ? '#10b981' : '#ef4444',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2,
      };

      const mapMarker = new google.maps.Marker({
        position: marker.position,
        map,
        title: marker.title,
        icon,
      });

      return mapMarker;
    });

    setMapMarkers(newMarkers);
  }, [map, markers]);

  useEffect(() => {
    if (map) {
      map.setCenter(center);
    }
  }, [map, center]);

  return (
    <div ref={mapRef} className={`w-full h-full rounded-xl ${className}`} />
  );
}