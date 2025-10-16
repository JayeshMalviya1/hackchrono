"use client";

import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { Ambulance, MapPin, Clock, Activity, Wrench } from 'lucide-react';
import { motion } from 'framer-motion';
import { mockAmbulances } from '../data/mockData';
import { ambulanceTracker } from '../services/websocketService';

export default function AmbulancePage() {
  const { t } = useTranslation();
  const [ambulances, setAmbulances] = useState(mockAmbulances);

  useEffect(() => {
    ambulanceTracker.connect();
    const unsubscribe = ambulanceTracker.onUpdate((update) => {
      console.log('Ambulance update:', update);
      // Update ambulance data in real-time
    });

    return () => {
      unsubscribe();
      ambulanceTracker.disconnect();
    };
  }, []);

  const stats = {
    total: ambulances.length,
    active: ambulances.filter(a => a.status === 'active').length,
    available: ambulances.filter(a => a.status === 'available').length,
    maintenance: ambulances.filter(a => a.status === 'maintenance').length,
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Ambulance className="w-8 h-8 text-primary" />
          {t('ambulance.title')}
        </h1>
        <p className="text-muted-foreground">Real-time ambulance tracking and dispatch management</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: t('ambulance.totalFleet'), value: stats.total, color: 'blue', icon: Ambulance },
          { label: t('ambulance.active'), value: stats.active, color: 'green', icon: Activity },
          { label: t('ambulance.available'), value: stats.available, color: 'yellow', icon: Ambulance },
          { label: t('ambulance.maintenance'), value: stats.maintenance, color: 'red', icon: Wrench },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-6 rounded-xl bg-card/50 backdrop-blur-sm border border-border"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                <Icon className={`w-5 h-5 ${
                  stat.color === 'blue' ? 'text-blue-500' :
                  stat.color === 'green' ? 'text-green-500' :
                  stat.color === 'yellow' ? 'text-yellow-500' :
                  'text-red-500'
                }`} />
              </div>
              <p className="text-3xl font-bold">{stat.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Ambulance List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {ambulances.map((ambulance, idx) => (
          <motion.div
            key={ambulance.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="p-6 rounded-xl bg-card/50 backdrop-blur-sm border border-border hover:shadow-lg transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-lg ${
                  ambulance.status === 'active' ? 'bg-green-500/20' :
                  ambulance.status === 'available' ? 'bg-yellow-500/20' :
                  'bg-red-500/20'
                }`}>
                  <Ambulance className={`w-6 h-6 ${
                    ambulance.status === 'active' ? 'text-green-600 dark:text-green-400' :
                    ambulance.status === 'available' ? 'text-yellow-600 dark:text-yellow-400' :
                    'text-red-600 dark:text-red-400'
                  }`} />
                </div>
                <div>
                  <h3 className="text-xl font-bold">{ambulance.id}</h3>
                  <p className="text-sm text-muted-foreground capitalize">{ambulance.status}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                ambulance.status === 'active' ? 'bg-green-500/20 text-green-600 dark:text-green-400' :
                ambulance.status === 'available' ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400' :
                'bg-red-500/20 text-red-600 dark:text-red-400'
              }`}>
                {ambulance.status.toUpperCase()}
              </span>
            </div>

            {ambulance.status !== 'maintenance' && (
              <>
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{ambulance.location}</span>
                  </div>
                  {ambulance.eta && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">ETA: {ambulance.eta} minutes</span>
                    </div>
                  )}
                  {ambulance.patientStatus && (
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">Patient: {ambulance.patientStatus}</span>
                    </div>
                  )}
                  {ambulance.destination && (
                    <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="text-xs text-muted-foreground mb-1">Destination</p>
                      <p className="font-semibold">{ambulance.destination}</p>
                    </div>
                  )}
                </div>

                {ambulance.status === 'available' && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-2 rounded-lg bg-primary text-primary-foreground font-medium"
                  >
                    {t('ambulance.dispatch')}
                  </motion.button>
                )}
              </>
            )}

            {ambulance.status === 'maintenance' && (
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                  <Wrench className="w-5 h-5" />
                  <span className="font-semibold">Under Maintenance</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Estimated return: 2 hours
                </p>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}