"use client";

import { useState } from 'react';
import { MapPin, Plus, Minus, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

interface MapContainerProps {
  markers?: Array<{
    id: string;
    lat: number;
    lng: number;
    type: string;
    label: string;
  }>;
  heatmapData?: Array<{
    lat: number;
    lng: number;
    intensity: number;
  }>;
  height?: string;
}

export default function MapContainer({ 
  markers = [], 
  heatmapData = [],
  height = "600px" 
}: MapContainerProps) {
  const [zoom, setZoom] = useState(12);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [center] = useState({ lat: 30.7333, lng: 76.7794 }); // Chandigarh

  return (
    <div className="relative rounded-xl overflow-hidden border border-border shadow-lg" style={{ height }}>
      {/* Map Background - Using a styled div as placeholder */}
      <div 
        className="w-full h-full bg-gradient-to-br from-blue-50 to-green-50 dark:from-slate-800 dark:to-slate-900 relative"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      >
        {/* Map Grid Center Indicator */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center p-8 bg-card/80 backdrop-blur-sm rounded-lg border border-border">
            <MapPin className="w-12 h-12 mx-auto mb-4 text-primary" />
            <p className="text-lg font-semibold mb-2">Live Map View</p>
            <p className="text-sm text-muted-foreground">
              Chandigarh - {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Zoom Level: {zoom}
            </p>
          </div>
        </div>

        {/* Heatmap Overlay Simulation */}
        {showHeatmap && heatmapData.map((point, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: point.intensity * 0.6, scale: 1 }}
            className="absolute rounded-full blur-3xl"
            style={{
              width: `${point.intensity * 200}px`,
              height: `${point.intensity * 200}px`,
              left: `${20 + (idx * 15)}%`,
              top: `${30 + (idx * 10)}%`,
              background: `radial-gradient(circle, rgba(239, 68, 68, ${point.intensity}) 0%, transparent 70%)`,
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* Markers */}
        {markers.map((marker, idx) => (
          <motion.div
            key={marker.id}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="absolute"
            style={{
              left: `${30 + (idx * 12)}%`,
              top: `${25 + (idx * 15)}%`,
            }}
          >
            <div className="relative group">
              <div className="p-2 bg-primary rounded-full shadow-lg cursor-pointer transform transition-transform group-hover:scale-125">
                <MapPin className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 bg-card border border-border rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap text-sm">
                {marker.label}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button
          onClick={() => setZoom(Math.min(zoom + 1, 18))}
          className="p-2 bg-card/90 backdrop-blur-sm border border-border rounded-lg shadow-lg hover:bg-accent transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
        <button
          onClick={() => setZoom(Math.max(zoom - 1, 8))}
          className="p-2 bg-card/90 backdrop-blur-sm border border-border rounded-lg shadow-lg hover:bg-accent transition-colors"
        >
          <Minus className="w-5 h-5" />
        </button>
        <button
          onClick={() => setShowHeatmap(!showHeatmap)}
          className={`p-2 backdrop-blur-sm border rounded-lg shadow-lg transition-colors ${
            showHeatmap ? 'bg-primary text-primary-foreground' : 'bg-card/90 hover:bg-accent'
          }`}
        >
          <Layers className="w-5 h-5" />
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 p-3 bg-card/90 backdrop-blur-sm border border-border rounded-lg shadow-lg">
        <h4 className="text-sm font-semibold mb-2">Map Legend</h4>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <span>Critical Zone</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full" />
            <span>High Risk</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full" />
            <span>Safe Zone</span>
          </div>
        </div>
      </div>
    </div>
  );
}