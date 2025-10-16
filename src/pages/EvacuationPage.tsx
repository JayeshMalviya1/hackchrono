"use client";

import { useTranslation } from 'react-i18next';
import { Navigation, Users, MapPin, Clock, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { mockEvacuationRoutes, mockShelters } from '../data/mockData';

export default function EvacuationPage() {
  const { t } = useTranslation();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Navigation className="w-8 h-8 text-primary" />
          {t('evacuation.title')}
        </h1>
        <p className="text-muted-foreground">Coordinate safe evacuation routes and shelter management</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Evacuation Routes */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <MapPin className="w-6 h-6" />
            {t('evacuation.activeRoutes')}
          </h2>
          {mockEvacuationRoutes.map((route, idx) => (
            <motion.div
              key={route.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-6 rounded-xl bg-card/50 backdrop-blur-sm border border-border hover:shadow-lg transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold">{route.name}</h3>
                  <p className="text-sm text-muted-foreground">{route.id}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  route.status === 'active'
                    ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                    : 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                }`}>
                  {t(`evacuation.${route.status}`)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{route.distance} {t('common.km')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{route.estimatedTime} {t('common.mins')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{route.evacuees} / {route.capacity}</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">{t('evacuation.capacity')}</span>
                  <span className="font-semibold">{Math.round((route.evacuees / route.capacity) * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-accent rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(route.evacuees / route.capacity) * 100}%` }}
                    transition={{ duration: 1, delay: idx * 0.2 }}
                    className={`h-full ${
                      route.evacuees / route.capacity > 0.8
                        ? 'bg-red-500'
                        : route.evacuees / route.capacity > 0.6
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                    }`}
                  />
                </div>
              </div>

              {/* Checkpoints */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">Checkpoints:</p>
                <div className="flex flex-wrap gap-2">
                  {route.checkpoints.map((checkpoint, cpIdx) => (
                    <div key={cpIdx} className="flex items-center gap-1 px-2 py-1 rounded bg-primary/10 text-xs">
                      <CheckCircle className="w-3 h-3" />
                      <span>{checkpoint}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Shelters */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6" />
            {t('evacuation.shelters')}
          </h2>
          {mockShelters.map((shelter, idx) => (
            <motion.div
              key={shelter.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-6 rounded-xl bg-card/50 backdrop-blur-sm border border-border hover:shadow-lg transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold">{shelter.name}</h3>
                  <p className="text-sm text-muted-foreground">{shelter.id}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  shelter.status === 'active'
                    ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                    : 'bg-gray-500/20 text-gray-600 dark:text-gray-400'
                }`}>
                  {shelter.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t('evacuation.capacity')}</p>
                  <p className="text-2xl font-bold">{shelter.capacity}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('evacuation.occupied')}</p>
                  <p className="text-2xl font-bold text-primary">{shelter.occupied}</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Occupancy</span>
                  <span className="font-semibold">{Math.round((shelter.occupied / shelter.capacity) * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-accent rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(shelter.occupied / shelter.capacity) * 100}%` }}
                    transition={{ duration: 1, delay: idx * 0.2 }}
                    className={`h-full ${
                      shelter.occupied / shelter.capacity > 0.8
                        ? 'bg-red-500'
                        : shelter.occupied / shelter.capacity > 0.6
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                    }`}
                  />
                </div>
              </div>

              {/* Facilities */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">Facilities:</p>
                <div className="flex flex-wrap gap-2">
                  {shelter.facilities.map((facility, fIdx) => (
                    <span key={fIdx} className="px-2 py-1 rounded bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-medium">
                      ✓ {facility}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}