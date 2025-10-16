"use client";

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Droplets, Flame, Heart, Navigation, MapPin } from 'lucide-react';
import DashboardCard from '../components/DashboardCard';
import CityMapOverview from '../components/CityMapOverview';
import { motion } from 'framer-motion';
import { getCurrentWeather, getWeatherIcon, type WeatherData } from '@/lib/weatherService';

export default function Dashboard() {
  const { t } = useTranslation();
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  
  useEffect(() => {
    // Fetch weather data on mount
    fetchWeather();
    
    // Update every 5 minutes
    const interval = setInterval(fetchWeather, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);
  
  const fetchWeather = async () => {
    try {
      const data = await getCurrentWeather();
      setWeatherData(data);
    } catch (error) {
      console.error('Failed to fetch weather:', error);
    }
  };

  const stats = [
    { 
      title: 'FLOOD RISK', 
      value: '85%', 
      subtitle: 'High alert • Sector 4',
      icon: Droplets, 
      iconBg: 'bg-cyan-50 dark:bg-cyan-900/20',
      iconColor: 'text-cyan-500'
    },
    { 
      title: 'FIRE ALERTS', 
      value: '2', 
      subtitle: 'Under control',
      icon: Flame, 
      iconBg: 'bg-red-50 dark:bg-red-900/20',
      iconColor: 'text-red-500'
    },
    { 
      title: 'HEALTH EMERGENCIES', 
      value: '15', 
      subtitle: 'Hospitals on alert',
      icon: Heart, 
      iconBg: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-500'
    },
    { 
      title: 'EVACUATIONS', 
      value: '3', 
      subtitle: 'Routes active',
      icon: Navigation, 
      iconBg: 'bg-yellow-50 dark:bg-yellow-900/20',
      iconColor: 'text-yellow-500'
    },
  ];

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Command Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400">Real-time overview of all emergency operations</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <DashboardCard key={idx} {...stat} delay={idx * 0.1} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Section - Takes 2 columns */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 h-[500px]"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">City Map Overview</h2>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full text-sm font-medium">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                GIS Integration
              </div>
            </div>
            
            {/* Interactive OpenStreetMap */}
            <CityMapOverview />
          </motion.div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Weather Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Weather Conditions</h3>
              {weatherData && (
                <span className="text-2xl">{getWeatherIcon(weatherData.weatherCode)}</span>
              )}
            </div>
            
            {weatherData ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-900/20">
                      <svg className="w-6 h-6 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Temperature</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">{weatherData.temperature}°C</p>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{weatherData.location}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                      <Droplets className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Humidity</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">{weatherData.humidity}%</p>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Current</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-cyan-50 dark:bg-cyan-900/20">
                      <svg className="w-6 h-6 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2C5.58 2 2 5.58 2 10s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm.5-10H9v5l4.25 2.52.77-1.28-3.52-2.09V6z"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Wind Speed</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">{weatherData.windSpeed} km/h</p>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{weatherData.windDirection} Direction</span>
                </div>

                {weatherData.precipitation > 0 && (
                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Droplets className="w-5 h-5 text-blue-500" />
                      <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">Precipitation</span>
                    </div>
                    <span className="text-sm font-bold text-blue-700 dark:text-blue-300">{weatherData.precipitation}mm</span>
                  </div>
                )}
                
                <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    Live data • Updates every 5 min
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-32">
                <div className="text-center">
                  <div className="inline-block w-8 h-8 border-4 border-[#fca311] border-t-transparent rounded-full animate-spin mb-2" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">Loading weather data...</p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Active Alerts */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Active Alerts</h3>
              <span className="px-2.5 py-1 bg-red-500 text-white text-xs font-bold rounded-full">5</span>
            </div>
            
            <div className="space-y-3">
              {[
                { title: 'Flash Flood Warning', location: 'Sector 4, Chandigarh', time: '2 mins ago', severity: 'CRITICAL', color: 'red' },
                { title: 'Industrial Fire Detected', location: 'Phase 8B, Mohali', time: '15 mins ago', severity: 'HIGH', color: 'orange' },
                { title: 'Medical Emergency', location: 'PGIMER, Chandigarh', time: '22 mins ago', severity: 'HIGH', color: 'orange' },
                { title: 'Road Blockage', location: 'Madhya Marg', time: '45 mins ago', severity: 'MEDIUM', color: 'yellow' },
              ].map((alert, idx) => (
                <div key={idx} className={`border-l-4 border-${alert.color}-500 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3`}>
                  <div className="flex items-start gap-2">
                    {alert.severity === 'CRITICAL' && <Flame className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />}
                    {alert.severity === 'HIGH' && <Flame className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />}
                    {alert.severity === 'MEDIUM' && <Heart className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{alert.title}</p>
                        <span className={`px-2 py-0.5 bg-${alert.color}-100 dark:bg-${alert.color}-900/30 text-${alert.color}-600 dark:text-${alert.color}-400 text-xs font-bold rounded`}>
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{alert.location}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{alert.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}