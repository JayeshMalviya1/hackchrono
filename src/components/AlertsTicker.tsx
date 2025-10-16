"use client";

import { useTranslation } from 'react-i18next';
import { AlertTriangle, Flame, Droplets, Wind } from 'lucide-react';
import { motion } from 'framer-motion';

interface Alert {
  id: number;
  type: 'flood' | 'fire' | 'earthquake' | 'cyclone';
  severity: 'critical' | 'high' | 'medium' | 'low';
  location: string;
  timestamp: string;
}

interface AlertsTickerProps {
  alerts: Alert[];
}

const alertIcons = {
  flood: Droplets,
  fire: Flame,
  earthquake: AlertTriangle,
  cyclone: Wind,
};

const severityColors = {
  critical: 'bg-red-500/20 border-red-500/50 text-red-600 dark:text-red-400',
  high: 'bg-orange-500/20 border-orange-500/50 text-orange-600 dark:text-orange-400',
  medium: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-600 dark:text-yellow-400',
  low: 'bg-blue-500/20 border-blue-500/50 text-blue-600 dark:text-blue-400',
};

export default function AlertsTicker({ alerts }: AlertsTickerProps) {
  const { t } = useTranslation();

  return (
    <div className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-4 overflow-hidden">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-destructive" />
        {t('dashboard.liveAlerts')}
      </h3>
      <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
        {alerts.map((alert, index) => {
          const Icon = alertIcons[alert.type];
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border ${severityColors[alert.severity]}`}
            >
              <div className="flex items-start gap-3">
                <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm uppercase">{t(`alerts.${alert.type}`)}</span>
                    <span className="text-xs opacity-75">
                      {new Date(alert.timestamp).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <p className="text-sm opacity-90">{alert.location}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      alert.severity === 'critical' ? 'bg-red-500/30' :
                      alert.severity === 'high' ? 'bg-orange-500/30' :
                      alert.severity === 'medium' ? 'bg-yellow-500/30' :
                      'bg-blue-500/30'
                    }`}>
                      {t(`alerts.${alert.severity}`)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}