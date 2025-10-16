"use client";

import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import MapContainer from '../components/MapContainer';
import { mockAlerts, mockAmbulances, mockHospitals, mockHeatmapData } from '../data/mockData';
import { motion } from 'framer-motion';
import { MapPin, Ambulance, Hospital, Shield, Flame, Droplets } from 'lucide-react';

export default function MapPage() {
  const { t } = useTranslation();
  const [activeLayers, setActiveLayers] = useState({
    heatmap: true,
    ambulances: true,
    hospitals: true,
    alerts: true,
  });

  const markers = [
    ...mockAlerts.map(alert => ({
      id: alert.id.toString(),
      lat: alert.coordinates.lat,
      lng: alert.coordinates.lng,
      type: alert.type,
      label: alert.location,
    })),
    ...mockAmbulances.filter(a => a.status === 'active').map(amb => ({
      id: amb.id,
      lat: amb.coordinates.lat,
      lng: amb.coordinates.lng,
      type: 'ambulance',
      label: amb.id,
    })),
  ];

  const toggleLayer = (layer: keyof typeof activeLayers) => {
    setActiveLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold mb-2">{t('map.title')}</h1>
        <p className="text-muted-foreground">Real-time GIS visualization and risk assessment</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Layers Control Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-6 rounded-xl bg-card/50 backdrop-blur-sm border border-border">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              {t('map.layers')}
            </h3>
            <div className="space-y-3">
              {[
                { key: 'heatmap', icon: Flame, label: t('map.heatmap'), color: 'text-red-500' },
                { key: 'ambulances', icon: Ambulance, label: t('map.ambulances'), color: 'text-blue-500' },
                { key: 'hospitals', icon: Hospital, label: t('map.hospitals'), color: 'text-green-500' },
                { key: 'alerts', icon: Droplets, label: 'Active Alerts', color: 'text-orange-500' },
              ].map(({ key, icon: Icon, label, color }) => (
                <button
                  key={key}
                  onClick={() => toggleLayer(key as keyof typeof activeLayers)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all ${
                    activeLayers[key as keyof typeof activeLayers]
                      ? 'bg-primary/10 border-primary/30'
                      : 'bg-card/30 border-border hover:bg-accent'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${color}`} />
                  <span className="font-medium flex-1 text-left">{label}</span>
                  <div className={`w-4 h-4 rounded border-2 ${
                    activeLayers[key as keyof typeof activeLayers]
                      ? 'bg-primary border-primary'
                      : 'border-border'
                  }`}>
                    {activeLayers[key as keyof typeof activeLayers] && (
                      <svg className="w-full h-full text-primary-foreground" viewBox="0 0 16 16">
                        <path fill="currentColor" d="M13.5 2L6 9.5 2.5 6 1 7.5l5 5 9-9z" />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="p-6 rounded-xl bg-card/50 backdrop-blur-sm border border-border space-y-4">
            <h3 className="text-lg font-bold">Live Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Active Zones</span>
                <span className="font-bold text-red-600 dark:text-red-400">4</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Ambulances</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">15</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Hospitals</span>
                <span className="font-bold text-green-600 dark:text-green-400">3</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Coverage</span>
                <span className="font-bold">98.5%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="lg:col-span-3">
          <MapContainer 
            markers={markers} 
            heatmapData={activeLayers.heatmap ? mockHeatmapData : []}
            height="calc(100vh - 200px)"
          />
        </div>
      </div>
    </div>
  );
}