"use client";

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import 'leaflet/dist/leaflet.css';
import { getCurrentWeather, getWeatherIcon, type WeatherData } from '@/lib/weatherService';
import { dijkstra, generateSmoothPath, getRouteStats, type RouteResult } from '@/lib/routeOptimizer';
import { CHANDIGARH_LOCATIONS } from '@/lib/roadNetwork';
import { getOSRMRoute, getOSRMRouteStats, type OSRMRoute } from '@/lib/osrmRouting';
import AmbulanceDispatch, { type DispatchedAmbulance } from './AmbulanceDispatch';

// Dynamically import map components to avoid SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const Circle = dynamic(
  () => import('react-leaflet').then((mod) => mod.Circle),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);
const Polyline = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polyline),
  { ssr: false }
);

// Mock emergency data with realistic road-based routes
const MOCK_DATA = {
  // Flood-prone zones (semi-transparent blue circles)
  floodZones: [
    { id: 1, position: [30.7333, 76.7794] as [number, number], radius: 800, severity: 'High', area: 'Sector 4' },
    { id: 2, position: [30.7450, 76.7900] as [number, number], radius: 600, severity: 'Medium', area: 'Sector 8' },
    { id: 3, position: [30.7200, 76.7650] as [number, number], radius: 500, severity: 'Low', area: 'Sector 2' },
  ],
  
  // Ambulance routes will be calculated using Dijkstra's algorithm
  // These are the start and destination points
  ambulanceRoutes: [
    { 
      id: 1, 
      startLocation: 'sector26',
      destination: 'pgimer',
      status: 'Active Route',
    },
    { 
      id: 2, 
      startLocation: 'sector8',
      destination: 'gmch32',
      status: 'Active Route',
    },
    { 
      id: 3, 
      startLocation: 'sector1',
      destination: 'gmsh16',
      status: 'Active Route',
    },
  ],
  
  // Fire hazard spots
  fireHazards: [
    { id: 1, position: [30.7400, 76.7850] as [number, number], severity: 'Critical', location: 'Industrial Area Phase 8B' },
    { id: 2, position: [30.7250, 76.7700] as [number, number], severity: 'Moderate', location: 'Sector 5 Market' },
  ],
  
  // Evacuation routes (red polylines)
  evacuationRoutes: [
    {
      id: 1,
      name: 'Route A - Sector 4 to Safe Zone',
      positions: [
        [30.7333, 76.7794] as [number, number],
        [30.7350, 76.7820] as [number, number],
        [30.7380, 76.7850] as [number, number],
        [30.7420, 76.7880] as [number, number],
      ],
    },
    {
      id: 2,
      name: 'Route B - Sector 8 Emergency Exit',
      positions: [
        [30.7450, 76.7900] as [number, number],
        [30.7470, 76.7920] as [number, number],
        [30.7500, 76.7950] as [number, number],
      ],
    },
  ],
};

// Custom icon creation function
const createCustomIcon = (type: 'ambulance' | 'fire') => {
  if (typeof window === 'undefined') return null;
  
  const L = require('leaflet');
  
  const iconHtml = type === 'ambulance' 
    ? `<div class="custom-marker ambulance-marker">
         <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
           <path d="M10 10H6"/>
           <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/>
           <path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.579l-1.04-2.08A1 1 0 0 0 16.88 9H14"/>
           <circle cx="7" cy="18" r="2"/>
           <circle cx="17" cy="18" r="2"/>
         </svg>
       </div>`
    : `<div class="custom-marker fire-marker">
         <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
           <path d="M12 2c1.5 3 4 4 5.5 6.5S20 13 20 15c0 3.866-3.134 7-7 7s-7-3.134-7-7c0-2 1-4.5 2.5-7S10.5 5 12 2z"/>
         </svg>
       </div>`;
  
  return L.divIcon({
    html: iconHtml,
    className: 'custom-leaflet-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

// Animated marker component for ambulances - Follows real OpenStreetMap route
interface AnimatedAmbulanceProps {
  ambulanceId: number;
  route: OSRMRoute;
  icon: any;
}

const AnimatedAmbulanceMarker = ({ ambulanceId, route, icon }: AnimatedAmbulanceProps) => {
  const markerRef = useRef<any>(null);
  const [currentRouteIndex, setCurrentRouteIndex] = useState(0);
  const [currentPos, setCurrentPos] = useState(route.geometry[0]);
  const [progress, setProgress] = useState(0);
  
  // Use real OpenStreetMap geometry - already contains actual road coordinates
  const smoothPath = route.geometry;
  
  // Calculate speed: 40 km/h = 11.11 m/s
  const SPEED_KMH = 40;
  const SPEED_MS = (SPEED_KMH * 1000) / 3600; // Convert to m/s: 11.11 m/s
  const UPDATE_INTERVAL = 50; // Update every 50ms
  
  useEffect(() => {
    // Calculate distance between consecutive waypoints
    const getSegmentDistance = (idx: number) => {
      if (idx >= smoothPath.length - 1) return 0;
      const [lat1, lng1] = smoothPath[idx];
      const [lat2, lng2] = smoothPath[idx + 1];
      
      // Haversine formula for distance
      const R = 6371000; // Earth's radius in meters
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLng = (lng2 - lng1) * Math.PI / 180;
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLng / 2) * Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };
    
    // Animate ambulance along the route path at 40 km/h
    const animationInterval = setInterval(() => {
      setProgress((prev) => {
        const segmentDistance = getSegmentDistance(currentRouteIndex);
        const distancePerUpdate = SPEED_MS * (UPDATE_INTERVAL / 1000); // Distance to move in this update
        const progressIncrement = segmentDistance > 0 ? distancePerUpdate / segmentDistance : 0.02;
        
        const newProgress = prev + progressIncrement;
        
        if (newProgress >= 1) {
          // Move to next waypoint
          setCurrentRouteIndex((prevIndex) => {
            const nextIndex = (prevIndex + 1) % smoothPath.length;
            return nextIndex;
          });
          return 0;
        }
        
        return newProgress;
      });
    }, UPDATE_INTERVAL);
    
    return () => clearInterval(animationInterval);
  }, [smoothPath.length, currentRouteIndex, SPEED_MS, UPDATE_INTERVAL]);
  
  useEffect(() => {
    // Interpolate position between current and next waypoint
    const currentWaypoint = smoothPath[currentRouteIndex];
    const nextWaypoint = smoothPath[(currentRouteIndex + 1) % smoothPath.length];
    
    if (currentWaypoint && nextWaypoint) {
      const lat = currentWaypoint[0] + (nextWaypoint[0] - currentWaypoint[0]) * progress;
      const lng = currentWaypoint[1] + (nextWaypoint[1] - currentWaypoint[1]) * progress;
      
      setCurrentPos([lat, lng]);
    }
  }, [progress, currentRouteIndex, smoothPath]);
  
  const stats = getOSRMRouteStats(route);
  
  return (
    <>
      {/* Show the real OpenStreetMap route as a light green polyline */}
      <Polyline
        positions={route.geometry}
        pathOptions={{
          color: '#10b981',
          weight: 4,
          opacity: 0.6,
          dashArray: '8, 12',
        }}
      />
      
      {/* Start and end markers */}
      <Circle
        center={route.geometry[0]}
        radius={50}
        pathOptions={{
          fillColor: '#3b82f6',
          fillOpacity: 0.5,
          color: '#2563eb',
          weight: 2,
        }}
      />
      <Circle
        center={route.geometry[route.geometry.length - 1]}
        radius={50}
        pathOptions={{
          fillColor: '#10b981',
          fillOpacity: 0.5,
          color: '#059669',
          weight: 2,
        }}
      />
      
      {/* Animated ambulance marker */}
      <Marker position={currentPos} icon={icon} ref={markerRef}>
        <Popup>
          <div className="text-sm">
            <h3 className="font-bold text-[#14213d] mb-2">🚑 Ambulance #{ambulanceId}</h3>
            <div className="space-y-1">
              <p className="text-gray-600"><span className="font-semibold">Distance:</span> {stats.distance}</p>
              <p className="text-gray-600"><span className="font-semibold">ETA:</span> {stats.duration}</p>
              <p className="text-gray-600"><span className="font-semibold">Speed:</span> 40 km/h</p>
            </div>
            <div className="mt-2 pt-2 border-t border-gray-200">
              <p className="text-xs text-green-600 font-semibold">✓ Real OpenStreetMap Route</p>
              <p className="text-xs text-gray-500">{route.geometry.length} GPS points</p>
            </div>
          </div>
        </Popup>
      </Marker>
    </>
  );
};

export default function CityMapOverview() {
  const [isClient, setIsClient] = useState(false);
  const [ambulanceIcon, setAmbulanceIcon] = useState<any>(null);
  const [fireIcon, setFireIcon] = useState<any>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(true);
  const [optimizedRoutes, setOptimizedRoutes] = useState<Map<number, OSRMRoute>>(new Map());
  const [dispatchedAmbulances, setDispatchedAmbulances] = useState<DispatchedAmbulance[]>([]);
  
  useEffect(() => {
    setIsClient(true);
    
    // Create custom icons after component mounts
    if (typeof window !== 'undefined') {
      setAmbulanceIcon(createCustomIcon('ambulance'));
      setFireIcon(createCustomIcon('fire'));
    }
    
    // Calculate optimized routes using Dijkstra's algorithm
    calculateAmbulanceRoutes();
    
    // Fetch weather data
    fetchWeatherData();
    
    // Update weather data every 5 minutes
    const weatherInterval = setInterval(fetchWeatherData, 5 * 60 * 1000);
    
    return () => clearInterval(weatherInterval);
  }, []);
  
  const calculateAmbulanceRoutes = async () => {
    const routes = new Map<number, OSRMRoute>();
    
    for (const ambulanceConfig of MOCK_DATA.ambulanceRoutes) {
      const startCoords = CHANDIGARH_LOCATIONS[ambulanceConfig.startLocation].coordinates;
      const destCoords = CHANDIGARH_LOCATIONS[ambulanceConfig.destination].coordinates;
      
      const route = await getOSRMRoute(startCoords, destCoords);
      if (route) {
        routes.set(ambulanceConfig.id, route);
        console.log(`Ambulance #${ambulanceConfig.id}: Real route calculated from OpenStreetMap`);
        console.log(`  From: ${CHANDIGARH_LOCATIONS[ambulanceConfig.startLocation].name}`);
        console.log(`  To: ${CHANDIGARH_LOCATIONS[ambulanceConfig.destination].name}`);
        console.log(`  Distance: ${(route.distance / 1000).toFixed(1)} km`);
        console.log(`  Geometry points: ${route.geometry.length}`);
      }
    }
    
    setOptimizedRoutes(routes);
  };
  
  const fetchWeatherData = async () => {
    try {
      setIsLoadingWeather(true);
      const data = await getCurrentWeather(30.7333, 76.7794); // Chandigarh coordinates
      setWeatherData(data);
    } catch (error) {
      console.error('Failed to fetch weather data:', error);
    } finally {
      setIsLoadingWeather(false);
    }
  };
  
  const handleDispatch = async (ambulance: DispatchedAmbulance) => {
    // Calculate route using real OpenStreetMap data
    const startCoords = CHANDIGARH_LOCATIONS[ambulance.startLocation].coordinates;
    const destCoords = CHANDIGARH_LOCATIONS[ambulance.destination].coordinates;
    
    const route = await getOSRMRoute(startCoords, destCoords);
    if (route) {
      setOptimizedRoutes(prev => new Map(prev).set(ambulance.id, route));
      setDispatchedAmbulances(prev => [...prev, ambulance]);
      console.log(`✅ Ambulance #${ambulance.id} dispatched at 40 km/h using real OpenStreetMap route`);
    }
  };
  
  const handleRemoveAmbulance = (id: number) => {
    setOptimizedRoutes(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
    setDispatchedAmbulances(prev => prev.filter(amb => amb.id !== id));
    console.log(`🛑 Ambulance #${id} removed from simulation`);
  };
  
  if (!isClient) {
    return (
      <div className="h-[calc(100%-60px)] bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-700 dark:to-gray-600 rounded-xl flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-[#fca311] border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-600 dark:text-gray-300">Loading Interactive Map...</p>
        </div>
      </div>
    );
  }
  
  return (
    <>
      {/* Custom Styles for Markers */}
      <style jsx global>{`
        .custom-leaflet-icon {
          background: transparent;
          border: none;
        }
        
        .custom-marker {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }
        
        .ambulance-marker {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        }
        
        .fire-marker {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
        }
        
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 4px 12px rgba(252, 163, 17, 0.4);
          }
          50% {
            transform: scale(1.1);
            box-shadow: 0 6px 20px rgba(252, 163, 17, 0.6);
          }
        }
        
        @keyframes glow {
          0%, 100% {
            opacity: 0.6;
          }
          50% {
            opacity: 0.9;
          }
        }
        
        .flood-zone-glow {
          animation: glow 3s ease-in-out infinite;
        }
        
        .leaflet-container {
          height: 100%;
          width: 100%;
          border-radius: 0.75rem;
          z-index: 1;
        }
        
        .leaflet-popup-content-wrapper {
          border-radius: 0.5rem;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        }
        
        .leaflet-popup-content {
          margin: 0.75rem;
        }
        
        /* Custom legend styling */
        .map-legend {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          padding: 1rem;
          border-radius: 0.75rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(20, 33, 61, 0.1);
        }
        
        .dark .map-legend {
          background: rgba(31, 41, 55, 0.95);
          border-color: rgba(229, 229, 229, 0.1);
        }
      `}</style>
      
      <div className="h-[calc(100%-60px)] relative rounded-xl overflow-hidden">
        <MapContainer
          center={[30.7333, 76.7794]}
          zoom={13}
          scrollWheelZoom={true}
          className="h-full w-full"
          zoomControl={true}
        >
          {/* OpenStreetMap Tiles */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Flood-prone zones - Semi-transparent blue circles with glow effect */}
          {MOCK_DATA.floodZones.map((zone) => (
            <Circle
              key={zone.id}
              center={zone.position}
              radius={zone.radius}
              pathOptions={{
                fillColor: '#3b82f6',
                fillOpacity: 0.25,
                color: '#2563eb',
                weight: 2,
                className: 'flood-zone-glow',
              }}
            >
              <Popup>
                <div className="text-sm">
                  <h3 className="font-bold text-[#14213d]">Flood Risk Zone</h3>
                  <p className="text-gray-600">Area: {zone.area}</p>
                  <p className="text-gray-600">Severity: <span className={`font-semibold ${
                    zone.severity === 'High' ? 'text-red-600' : 
                    zone.severity === 'Medium' ? 'text-orange-600' : 'text-yellow-600'
                  }`}>{zone.severity}</span></p>
                  <p className="text-xs text-gray-500 mt-1">Radius: {zone.radius}m</p>
                  {/* INTEGRATION POINT: Weather API can provide real-time flood predictions here */}
                </div>
              </Popup>
            </Circle>
          ))}
          
          {/* Ambulances with optimized routes using Dijkstra's algorithm */}
          {ambulanceIcon && Array.from(optimizedRoutes.entries()).map(([ambulanceId, route]) => (
            <AnimatedAmbulanceMarker
              key={ambulanceId}
              ambulanceId={ambulanceId}
              route={route}
              icon={ambulanceIcon}
            />
          ))}
          
          {/* Fire hazard spots with flame markers */}
          {fireIcon && MOCK_DATA.fireHazards.map((fire) => (
            <Marker key={fire.id} position={fire.position} icon={fireIcon}>
              <Popup>
                <div className="text-sm">
                  <h3 className="font-bold text-[#14213d]">Fire Hazard</h3>
                  <p className="text-gray-600">Location: {fire.location}</p>
                  <p className="text-gray-600">Severity: <span className={`font-semibold ${
                    fire.severity === 'Critical' ? 'text-red-600' : 'text-orange-600'
                  }`}>{fire.severity}</span></p>
                  {/* INTEGRATION POINT: Gemini chatbot can overlay AI-generated alerts here */}
                </div>
              </Popup>
            </Marker>
          ))}
          
          {/* Evacuation routes - Red polylines */}
          {MOCK_DATA.evacuationRoutes.map((route) => (
            <Polyline
              key={route.id}
              positions={route.positions}
              pathOptions={{
                color: '#ef4444',
                weight: 4,
                opacity: 0.8,
                dashArray: '10, 10',
              }}
            >
              <Popup>
                <div className="text-sm">
                  <h3 className="font-bold text-[#14213d]">{route.name}</h3>
                  <p className="text-gray-600">Status: Active</p>
                  <p className="text-xs text-gray-500 mt-1">Follow this route for safe evacuation</p>
                </div>
              </Popup>
            </Polyline>
          ))}
        </MapContainer>
        
        {/* Legend in bottom-left corner */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="absolute bottom-4 left-4 z-[1000] map-legend"
        >
          <h4 className="text-sm font-bold text-[#14213d] dark:text-[#e5e5e5] mb-3">Map Symbols</h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-500 opacity-50 border-2 border-blue-600" />
              <span className="text-gray-700 dark:text-gray-300">Flood-prone Zone</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z"/>
                </svg>
              </div>
              <span className="text-gray-700 dark:text-gray-300">Ambulance (Live)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 bg-green-500 opacity-40" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #10b981 0, #10b981 5px, transparent 5px, transparent 10px)' }} />
              <span className="text-gray-700 dark:text-gray-300">Ambulance Route</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd"/>
                </svg>
              </div>
              <span className="text-gray-700 dark:text-gray-300">Fire Hazard</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 bg-red-500" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #ef4444 0, #ef4444 10px, transparent 10px, transparent 20px)' }} />
              <span className="text-gray-700 dark:text-gray-300">Evacuation Route</span>
            </div>
          </div>
          
          {/* Real-time Weather Data from Open-Meteo API */}
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
            <h5 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
              {weatherData && <span>{getWeatherIcon(weatherData.weatherCode)}</span>}
              Live Weather
            </h5>
            {isLoadingWeather ? (
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <div className="w-3 h-3 border-2 border-[#fca311] border-t-transparent rounded-full animate-spin" />
                Loading...
              </div>
            ) : weatherData ? (
              <div className="space-y-1">
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  <span className="font-semibold">Temp:</span> {weatherData.temperature}°C
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  <span className="font-semibold">Humidity:</span> {weatherData.humidity}%
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  <span className="font-semibold">Wind:</span> {weatherData.windSpeed} km/h {weatherData.windDirection}
                </p>
                {weatherData.precipitation > 0 && (
                  <p className="text-xs text-blue-600 dark:text-blue-400">
                    <span className="font-semibold">Rain:</span> {weatherData.precipitation}mm
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-400">Weather data unavailable</p>
            )}
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              Updates every 5 minutes
            </p>
          </div>
        </motion.div>
        
        {/* Ambulance Dispatch Control Panel */}
        <AmbulanceDispatch
          onDispatch={handleDispatch}
          activeAmbulances={dispatchedAmbulances}
          onRemove={handleRemoveAmbulance}
        />
      </div>
    </>
  );
}
