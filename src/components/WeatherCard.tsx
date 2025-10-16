"use client";

import { useTranslation } from 'react-i18next';
import { Cloud, Droplets, Wind, Thermometer } from 'lucide-react';
import { motion } from 'framer-motion';

interface WeatherCardProps {
  data: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
    condition: string;
  };
}

export default function WeatherCard({ data }: WeatherCardProps) {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 backdrop-blur-sm"
    >
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <Cloud className="w-5 h-5" />
        {t('dashboard.weatherConditions')}
      </h3>
      
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-5xl font-bold">{data.temperature}°C</p>
          <p className="text-muted-foreground mt-1">{data.condition}</p>
        </div>
        <Cloud className="w-16 h-16 text-blue-500 opacity-50" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-card/50">
          <Thermometer className="w-5 h-5 text-orange-500" />
          <div>
            <p className="text-xs text-muted-foreground">{t('dashboard.temperature')}</p>
            <p className="font-semibold">{data.temperature}°C</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 p-3 rounded-lg bg-card/50">
          <Droplets className="w-5 h-5 text-blue-500" />
          <div>
            <p className="text-xs text-muted-foreground">{t('dashboard.humidity')}</p>
            <p className="font-semibold">{data.humidity}%</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 p-3 rounded-lg bg-card/50">
          <Wind className="w-5 h-5 text-cyan-500" />
          <div>
            <p className="text-xs text-muted-foreground">{t('dashboard.windSpeed')}</p>
            <p className="font-semibold">{data.windSpeed} km/h</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 p-3 rounded-lg bg-card/50">
          <Droplets className="w-5 h-5 text-purple-500" />
          <div>
            <p className="text-xs text-muted-foreground">{t('dashboard.precipitation')}</p>
            <p className="font-semibold">{data.precipitation} mm</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}