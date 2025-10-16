"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Navigation, Clock, MapPin } from 'lucide-react';
import { CHANDIGARH_LOCATIONS } from '@/lib/roadNetwork';

export interface DispatchedAmbulance {
  id: number;
  startLocation: string;
  destination: string;
  status: 'dispatched' | 'en-route' | 'arrived';
  dispatchTime: Date;
}

interface AmbulanceDispatchProps {
  onDispatch: (ambulance: DispatchedAmbulance) => void;
  activeAmbulances: DispatchedAmbulance[];
  onRemove: (id: number) => void;
}

export default function AmbulanceDispatch({ onDispatch, activeAmbulances, onRemove }: AmbulanceDispatchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedStart, setSelectedStart] = useState('');
  const [selectedDestination, setSelectedDestination] = useState('');
  const [nextId, setNextId] = useState(4); // Start from 4 since we have 3 default ambulances

  // Get available locations
  const locations = Object.entries(CHANDIGARH_LOCATIONS).map(([id, location]) => ({
    id,
    name: location.name,
    type: location.type,
  }));

  // Filter locations by type for easier selection
  const hospitals = locations.filter(loc => loc.type === 'hospital');
  const sectors = locations.filter(loc => loc.type === 'sector');
  const emergencyPoints = locations.filter(loc => loc.type === 'emergency');

  const handleDispatch = () => {
    if (!selectedStart || !selectedDestination) {
      alert('Please select both start location and destination');
      return;
    }

    if (selectedStart === selectedDestination) {
      alert('Start and destination cannot be the same');
      return;
    }

    // Proceed to dispatch; OSRM will compute the real route downstream
    console.log(`🚑 Dispatch request from ${selectedStart} to ${selectedDestination}`);

    const newAmbulance: DispatchedAmbulance = {
      id: nextId,
      startLocation: selectedStart,
      destination: selectedDestination,
      status: 'dispatched',
      dispatchTime: new Date(),
    };

    onDispatch(newAmbulance);
    setNextId(nextId + 1);
    
    // Reset form
    setSelectedStart('');
    setSelectedDestination('');
    setIsOpen(false);

    // Show success message
    alert(`✅ Ambulance #${nextId} dispatched! Calculating optimal route on real roads...`);
  };

  return (
    <div className="absolute top-4 right-4 z-[1000]">
      {/* Dispatch Button */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-[#fca311] to-orange-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 font-semibold hover:shadow-xl transition-shadow"
        >
          <Plus className="w-5 h-5" />
          Dispatch Ambulance
        </motion.button>
      )}

      {/* Dispatch Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 w-96"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                🚑 Dispatch Ambulance
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Form */}
            <div className="space-y-4">
              {/* Start Location */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Start Location
                </label>
                <select
                  value={selectedStart}
                  onChange={(e) => setSelectedStart(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#fca311] focus:border-transparent"
                >
                  <option value="">Select start location...</option>
                  
                  <optgroup label="🏥 Hospitals">
                    {hospitals.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.name}</option>
                    ))}
                  </optgroup>
                  
                  <optgroup label="🏘️ Sectors">
                    {sectors.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.name}</option>
                    ))}
                  </optgroup>
                  
                  <optgroup label="🚨 Emergency Points">
                    {emergencyPoints.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.name}</option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Destination */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  <Navigation className="w-4 h-4 inline mr-1" />
                  Destination
                </label>
                <select
                  value={selectedDestination}
                  onChange={(e) => setSelectedDestination(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#fca311] focus:border-transparent"
                >
                  <option value="">Select destination...</option>
                  
                  <optgroup label="🏥 Hospitals">
                    {hospitals.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.name}</option>
                    ))}
                  </optgroup>
                  
                  <optgroup label="🏘️ Sectors">
                    {sectors.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.name}</option>
                    ))}
                  </optgroup>
                  
                  <optgroup label="🚨 Emergency Points">
                    {emergencyPoints.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.name}</option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Speed Info */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <div className="text-sm">
                  <p className="font-semibold text-blue-900 dark:text-blue-100">Speed: 40 km/h</p>
                  <p className="text-blue-700 dark:text-blue-300 text-xs">Realistic emergency vehicle speed</p>
                </div>
              </div>

              {/* Dispatch Button */}
              <button
                onClick={handleDispatch}
                disabled={!selectedStart || !selectedDestination}
                className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
              >
                🚨 Dispatch Now
              </button>
            </div>

            {/* Active Ambulances List */}
            {activeAmbulances.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Active Ambulances ({activeAmbulances.length})
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {activeAmbulances.map((ambulance) => (
                    <div
                      key={ambulance.id}
                      className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 flex items-center justify-between"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          🚑 Ambulance #{ambulance.id}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {CHANDIGARH_LOCATIONS[ambulance.startLocation]?.name} → {CHANDIGARH_LOCATIONS[ambulance.destination]?.name}
                        </p>
                        <span className="inline-block mt-1 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-medium rounded">
                          {ambulance.status}
                        </span>
                      </div>
                      <button
                        onClick={() => onRemove(ambulance.id)}
                        className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors"
                        title="Remove ambulance"
                      >
                        <X className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
