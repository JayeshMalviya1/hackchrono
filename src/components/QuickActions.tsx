"use client";

import { useTranslation } from 'react-i18next';
import { Ambulance, Navigation, Bell, Map } from 'lucide-react';
import { motion } from 'framer-motion';

interface QuickActionsProps {
  onAction?: (action: string) => void;
}

const actions = [
  { id: 'deploy-ambulance', icon: Ambulance, label: 'dashboard.deployAmbulance', color: 'red' },
  { id: 'initiate-evacuation', icon: Navigation, label: 'dashboard.initiateEvacuation', color: 'orange' },
  { id: 'send-alert', icon: Bell, label: 'dashboard.sendAlert', color: 'yellow' },
  { id: 'view-map', icon: Map, label: 'dashboard.viewMap', color: 'blue' },
];

export default function QuickActions({ onAction }: QuickActionsProps) {
  const { t } = useTranslation();

  return (
    <div className="p-6 rounded-xl bg-card/50 backdrop-blur-sm border border-border">
      <h3 className="text-lg font-bold mb-4">{t('dashboard.quickActions')}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {actions.map((action, idx) => {
          const Icon = action.icon;
          return (
            <motion.button
              key={action.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onAction?.(action.id)}
              className={`
                p-4 rounded-lg border transition-all text-left
                ${action.color === 'red' ? 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20' :
                  action.color === 'orange' ? 'bg-orange-500/10 border-orange-500/30 hover:bg-orange-500/20' :
                  action.color === 'yellow' ? 'bg-yellow-500/10 border-yellow-500/30 hover:bg-yellow-500/20' :
                  'bg-blue-500/10 border-blue-500/30 hover:bg-blue-500/20'
                }
              `}
            >
              <Icon className={`w-6 h-6 mb-2 ${
                action.color === 'red' ? 'text-red-600 dark:text-red-400' :
                action.color === 'orange' ? 'text-orange-600 dark:text-orange-400' :
                action.color === 'yellow' ? 'text-yellow-600 dark:text-yellow-400' :
                'text-blue-600 dark:text-blue-400'
              }`} />
              <p className="font-semibold text-sm">{t(action.label)}</p>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}