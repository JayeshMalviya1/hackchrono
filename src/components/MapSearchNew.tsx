import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { searchLocation, reverseGeocode, formatAddress } from '@/lib/geocoding';
import { getOSRMRoute, calculateETAFromRoute } from '@/lib/osrmRouting';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiMapPin, FiNavigation, FiClock, FiMap, FiSettings, FiUser, FiBell, FiMenu, FiX } from 'react-icons/fi';

// Custom Icons
const ambulanceIcon = L.divIcon({
  html: `
    <div style="position: relative; width: 32px; height: 32px;">
      <svg viewBox="0 0 24 24" fill="#EF4444" width="32" height="32">
        <path d="M19 7h-1V6a3 3 0 0 0-3-3H9a3 3 0 0 0-3 3v1H5a3 3 0 0 0-3 3v9a2 2 0 0 0 2 2h2a3 3 0 0 0 6 0h4a3 3 0 0 0 6 0h2a2 2 0 0 0 2-2v-9a3 3 0 0 0-3-3zM9 6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1H9V6zm-1 13a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm10 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/>
      </svg>
      <div style="position: absolute; top: -8px; right: -8px; background: #EF4444; color: white; border-radius: 50%; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold;">
        <span style="transform: translateY(-1px)">!</span>
      </div>
    </div>
  `,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

// Default view for Chandigarh
const CHANDIGARH_COORDS: [number, number] = [30.7333, 76.7794];
const ZOOM_LEVEL = 12;

interface Location {
  display_name: string;
  lat: number;
  lon: number;
  address?: any;
  type?: 'hospital' | 'sector' | 'landmark' | 'emergency';
}

interface Route {
  geometry: [number, number][];
  distance: number;
  duration: number;
  steps: Array<{
    distance: number;
    duration: number;
    instruction: string;
    name: string;
  }>;
}

const MapSearchNew: React.FC = () => {
  const [query, setQuery] = useState('');
  const [startLocation, setStartLocation] = useState<Location | null>(null);
  const [endLocation, setEndLocation] = useState<Location | null>(null);
  const [searchResults, setSearchResults] = useState<Location[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [route, setRoute] = useState<Route | null>(null);
  const [currentPosition, setCurrentPosition] = useState<[number, number] | null>(null);
  const [progress, setProgress] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeTab, setActiveTab] = useState('map');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeStep, setActiveStep] = useState(0);
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'New emergency alert in Sector 17', time: '2 min ago', read: false },
    { id: 2, message: 'Traffic congestion near Sector 35', time: '15 min ago', read: true },
  ]);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<L.Map>(null);

  // Load user's current location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos: [number, number] = [position.coords.latitude, position.coords.longitude];
          setCurrentPosition(pos);
          // Set map view to current position if available
          if (mapRef.current) {
            mapRef.current.flyTo(pos, 15);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          setCurrentPosition(CHANDIGARH_COORDS);
        }
      );
    } else {
      setCurrentPosition(CHANDIGARH_COORDS);
    }
  }, []);

  // Search for locations as user types
  useEffect(() => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        setIsSearching(true);
        const results = await searchLocation(query, {
          viewbox: [76.6, 30.6, 77.0, 30.9],
          limit: 5,
        });
        
        setSearchResults(
          results.map((result: any) => ({
            display_name: result.display_name,
            lat: parseFloat(result.lat),
            lon: parseFloat(result.lon),
            address: result.address,
          }))
        );
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  // Handle location selection from search results
  const handleLocationSelect = (location: Location, isStart: boolean) => {
    if (isStart) {
      setStartLocation(location);
    } else {
      setEndLocation(location);
    }
    setSearchResults([]);
    setQuery('');
    
    // Fly to selected location
    if (mapRef.current) {
      mapRef.current.flyTo([location.lat, location.lon], 15);
    }
  };

  // Calculate route between two points
  const calculateRoute = async () => {
    if (!startLocation || !endLocation) return;

    try {
      const osrmRoute = await getOSRMRoute(
        [startLocation.lat, startLocation.lon],
        [endLocation.lat, endLocation.lon]
      );

      if (osrmRoute) {
        // Convert OSRM leg steps to our Route steps
        const steps = (osrmRoute.legs[0]?.steps || []).map(step => ({
          distance: step.distance,
          duration: step.duration,
          instruction: `Continue on ${step.name || 'road'}`,
          name: step.name || 'Road',
        }));

        const route: Route = {
          geometry: osrmRoute.geometry,
          distance: osrmRoute.distance,
          duration: osrmRoute.duration,
          steps: steps.length > 0 ? steps : [
            { distance: osrmRoute.distance, duration: osrmRoute.duration, instruction: 'Follow route to destination', name: 'Route' }
          ],
        };
        
        setRoute(route);
        setProgress(0);
        setActiveStep(0);
        
        // Fit bounds to show entire route
        if (mapRef.current && route.geometry.length > 0) {
          const bounds = L.latLngBounds(route.geometry);
          mapRef.current.fitBounds(bounds.pad(0.2));
        }
      } else {
        // Friendly inline error
        alert('No drivable route found between the selected points. Try moving the pins closer to nearby roads.');
      }
    } catch (error) {
      console.error('Error calculating route:', error);
      alert('Routing failed. Please try again in a moment.');
    }
  };

  // Simulate ambulance movement
  useEffect(() => {
    if (!route || !isSimulating) return;

    const totalPoints = route.geometry.length;
    let currentPoint = 0;

    const interval = setInterval(() => {
      if (currentPoint >= totalPoints - 1) {
        clearInterval(interval);
        setIsSimulating(false);
        return;
      }

      currentPoint++;
      const newProgress = (currentPoint / (totalPoints - 1)) * 100;
      setProgress(newProgress);
      
      // Update active step based on progress
      const stepProgress = (currentPoint / (totalPoints - 1)) * route.steps.length;
      setActiveStep(Math.min(Math.floor(stepProgress), route.steps.length - 1));
      
      // Update map view to follow the ambulance
      if (mapRef.current && currentPoint % 5 === 0) {
        const [lat, lng] = route.geometry[currentPoint];
        mapRef.current.flyTo([lat, lng], 17, { duration: 0.5 });
      }
    }, 50); // Smoother animation with more frequent updates

    return () => clearInterval(interval);
  }, [route, isSimulating]);

  // Get current position based on simulation progress
  const getCurrentPosition = (): [number, number] | null => {
    if (!route || route.geometry.length === 0) return null;
    
    const totalPoints = route.geometry.length;
    const targetIndex = Math.min(
      Math.floor((progress / 100) * (totalPoints - 1)),
      totalPoints - 2
    );
    
    const [startLat, startLng] = route.geometry[targetIndex];
    const [endLat, endLng] = route.geometry[targetIndex + 1];
    const segmentProgress = (progress % (100 / (totalPoints - 1))) * (totalPoints - 1) / 100;
    
    return [
      startLat + (endLat - startLat) * segmentProgress,
      startLng + (endLng - startLng) * segmentProgress,
    ];
  };

  // Start simulation
  const startSimulation = () => {
    if (!route) return;
    setIsSimulating(true);
  };

  // Pause simulation
  const pauseSimulation = () => {
    setIsSimulating(false);
  };

  // Reset everything
  const reset = () => {
    setStartLocation(null);
    setEndLocation(null);
    setRoute(null);
    setProgress(0);
    setIsSimulating(false);
    setActiveStep(0);
  };\n
  // Format time in minutes to HH:MM format
  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours > 0 ? `${hours}h ` : ''}${mins}m`;
  };

  // Get ETA based on current time and duration
  const getETA = (duration: number): string => {
    const now = new Date();
    now.setSeconds(now.getSeconds() + duration);
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Get current location name
  const getCurrentLocationName = (): string => {
    if (!route || !activeStep) return startLocation?.display_name || '';
    return route.steps[Math.min(activeStep, route.steps.length - 1)].name;
  };

  // Toggle notification read status
  const toggleNotificationRead = (id: number) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: !n.read } : n
    ));
  };

  // Get current position marker rotation based on route direction
  const getRotationAngle = (): number => {
    if (!route || route.geometry.length < 2) return 0;
    
    const totalPoints = route.geometry.length;
    const currentIndex = Math.min(
      Math.floor((progress / 100) * (totalPoints - 1)),
      totalPoints - 2
    );
    
    if (currentIndex >= totalPoints - 2) return 0;
    
    const [x1, y1] = route.geometry[currentIndex];
    const [x2, y2] = route.geometry[currentIndex + 1];
    
    // Calculate angle in radians
    const angleRad = Math.atan2(y2 - y1, x2 - x1);
    // Convert to degrees and adjust for map orientation
    return (angleRad * 180) / Math.PI + 90;
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <motion.div 
        className={`bg-white shadow-lg z-20 ${sidebarOpen ? 'w-80' : 'w-20'} transition-all duration-300 flex flex-col`}
        initial={{ x: 0 }}
        animate={{ width: sidebarOpen ? 320 : 80 }}
      >
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          {sidebarOpen ? (
            <h1 className="text-xl font-bold text-gray-800">Raksha360</h1>
          ) : (
            <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center text-white">
              R
            </div>
          )}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-gray-500 hover:text-gray-700"
          >
            {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {sidebarOpen && (
            <>
              <div className="mb-6">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Navigation
                </h2>
                <nav className="space-y-1">
                  {[
                    { icon: <FiMap size={20} />, label: 'Map View', id: 'map' },
                    { icon: <FiNavigation size={20} />, label: 'Routes', id: 'routes' },
                    { icon: <FiBell size={20} />, label: 'Alerts', id: 'alerts' },
                    { icon: <FiSettings size={20} />, label: 'Settings', id: 'settings' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        activeTab === item.id
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span className="mr-3">{item.icon}</span>
                      {item.label}
                      {item.id === 'alerts' && notifications.some(n => !n.read) && (
                        <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                          {notifications.filter(n => !n.read).length}
                        </span>
                      )}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="mt-8">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Quick Actions
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  <button className="flex flex-col items-center justify-center p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-1">
                      <FiUser size={16} />
                    </div>
                    <span className="text-xs text-gray-700">Profile</span>
                  </button>
                  <button className="flex flex-col items-center justify-center p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-1">
                      <FiBell size={16} />
                    </div>
                    <span className="text-xs text-gray-700">Alerts</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
              {sidebarOpen ? 'JD' : 'J'}
            </div>
            {sidebarOpen && (
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-800">John Doe</p>
                <p className="text-xs text-gray-500">Emergency Dispatcher</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white shadow-sm z-10">
          <div className="flex items-center justify-between px-6 py-3">
            <h1 className="text-xl font-semibold text-gray-800">
              {activeTab === 'map' && 'Emergency Response Map'}
              {activeTab === 'routes' && 'Route Planning'}
              {activeTab === 'alerts' && 'Alerts & Notifications'}
              {activeTab === 'settings' && 'Settings'}
            </h1>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <button className="p-2 text-gray-500 hover:text-gray-700 relative">
                  <FiBell size={20} />
                  {notifications.some(n => !n.read) && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>
              </div>
              <div className="h-8 w-px bg-gray-200"></div>
              <button className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                  JD
                </div>
                {sidebarOpen && <span className="text-sm font-medium text-gray-700">John Doe</span>}
              </button>
            </div>
          </div>
        </header>

        {/* Map Area */}
        <div className="flex-1 relative overflow-hidden">
          {currentPosition && (
            <div className="h-full w-full">
              <MapContainer
                center={currentPosition}
                zoom={ZOOM_LEVEL}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
                ref={mapRef}
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                {/* Current Position */}
                {currentPosition && (
                  <Marker 
                    position={currentPosition} 
                    icon={L.icon({
                      iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzI1NjNFQyI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bTAgMThjLTQuNDEgMC04LTMuNTktOC04czMuNTktOCA4LTggOCAzLjU5IDggOC0zLjU5IDgtOCA4eiIvPjxwYXRoIGQ9Ik0xMiA4Yy0yLjIxIDAtNCAxLjc5LTQgNHMxLjc5IDQgNCA0IDQtMS43OSA0LTRzLTEuNzktNC00LTR6Ii8+PC9zdmc+',
                      iconSize: [32, 32],
                      iconAnchor: [16, 32],
                    })}
                  >
                    <Popup>Your current location</Popup>
                  </Marker>
                )}

                {/* Start Location */}
                {startLocation && (
                  <Marker
                    position={[startLocation.lat, startLocation.lon]}
                    icon={L.icon({
                      iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzI1NkJGRiI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bS0xIDE4di02SDd2LTJoNHYtMmgydjJoNHYyaC00djZoLTJ6Ii8+PC9zdmc+',
                      iconSize: [32, 32],
                      iconAnchor: [16, 32],
                    })}
                  >
                    <Popup>
                      <div className="font-medium">Start Point</div>
                      <div className="text-sm">{formatAddress(startLocation)}</div>
                    </Popup>
                  </Marker>
                )}

                {/* End Location */}
                {endLocation && (
                  <Marker
                    position={[endLocation.lat, endLocation.lon]}
                    icon={L.icon({
                      iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzFENDFBMyI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bS0yIDE1bC01LTUgMS40MS0xLjQxTDEwIDE0LjE3bDcuNTktNy41OUwxOSID4iLz48L3N2Zz4=',
                      iconSize: [32, 32],
                      iconAnchor: [16, 32],
                    })}
                  >
                    <Popup>
                      <div className="font-medium">Destination</div>
                      <div className="text-sm">{formatAddress(endLocation)}</div>
                    </Popup>
                  </Marker>
                )}

                {/* Route */}
                {route && (
                  <>
                    <Polyline
                      positions={route.geometry}
                      pathOptions={{ 
                        color: '#3B82F6', 
                        weight: 5, 
                        opacity: 0.8,
                        lineCap: 'round',
                        lineJoin: 'round',
                      }}
                    />
                    
                    {/* Ambulance Marker */}
                    {isSimulating && getCurrentPosition() && (
                      <Marker 
                        position={getCurrentPosition()!} 
                        icon={L.icon({
                          iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIiBmaWxsPSIjRUY0NDRGIj48cGF0aCBkPSJTTTQ5OS4xIDYuM2MtOC4zLTguMy0xNy41LTEyLjUtMjcuNy0xMi41LTEwLjIgMC0xOS4zIDQu2C0yNy43IDEyLjVMNDAuMSAyNzUuNGMtMTYuMiAxNi4yLTE2LjIgMzIuNyAwIDQ4LjkgMTYuMiAxNi4yIDMyLjcgMTYuMiA0OC45IDBsMjY5LjItMjY5LjJjMTYuNi0xNi42IDE2LjYtMzIuNyAwLTQ5LjN6TTI0My4yIDI5MS4xYy0xOS4zIDE5LjMtMzguNiIDI0LjktNDguOSAyNC45LTEwLjIgMC0xOS4zLTUuNi0yNy43LTE0QzE1OC4yIDI5My44IDEyOCAzMjQgOTUuNSAzNTYuNWMtMTkuMyAxOS4zLTE5LjMgMzguNiAwIDU3LjlzMzguNiAxOS4zIDU3LjkgMGMyMzYuNi0yMzYuNiAyMzYuNi0yMzYuNiAyMzYuNi0yMzYuNnMyMDAuMy0yMDAuMyAyMzYuNi0yMzYuNmMxOS4zLTE5LjMgMTkuMy0zOC42IDAtNTcuOXoiLz48L3N2Zz4=',
                          iconSize: [32, 32],
                          iconAnchor: [16, 16],
                          className: 'ambulance-marker',
                        })}
                        rotationAngle={getRotationAngle()}
                        rotationOrigin="center"
                      >
                        <Popup>
                          <div className="font-medium">Ambulance</div>
                          <div className="text-xs">ETA: {getETA(route.duration)}</div>
                        </Popup>
                      </Marker>
                    )}
                  </>
                )}
              </MapContainer>
            </div>
          )}

          {/* Search Bar */}
          <div className="absolute top-4 left-4 right-4 z-10">
            <div className="bg-white rounded-lg shadow-xl overflow-hidden max-w-2xl mx-auto">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for a location..."
                  className="block w-full pl-10 pr-3 py-3 border-0 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-0 sm:text-sm"
                />
                {query && (
                  <button
                    onClick={() => {
                      setQuery('');
                      setSearchResults([]);
                      searchInputRef.current?.focus();
                    }}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <FiX className="h-5 w-5 text-gray-400 hover:text-gray-500" />
                  </button>
                )}
              </div>

              {/* Search Results */}
              <AnimatePresence>
                {searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-gray-200 overflow-hidden"
                  >
                    <div className="max-h-60 overflow-y-auto">
                      {searchResults.map((result, index) => (
                        <div
                          key={index}
                          className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center"
                          onClick={() => {
                            handleLocationSelect(result, !startLocation || (!!startLocation && !!endLocation));
                            if (mapRef.current) {
                              mapRef.current.flyTo([result.lat, result.lon], 15);
                            }
                          }}
                        >
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                              <FiMapPin size={16} />
                            </div>
                          </div>
                          <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900">
                              {result.address?.road || 'Unnamed Road'}
                            </p>
                            <p className="text-xs text-gray-500">
                              {[result.address?.suburb, result.address?.city, result.address?.state, result.address?.postcode]
                                .filter(Boolean)
                                .join(', ')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Location Selection */}
              {(startLocation || endLocation) && (
                <div className="border-t border-gray-200 p-3 bg-gray-50">
                  <div className="space-y-2">
                    {startLocation && (
                      <div className="flex items-center justify-between p-2 bg-white rounded border border-gray-200">
                        <div className="flex items-center">
                          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-medium">A</div>
                          <span className="ml-2 text-sm text-gray-700 truncate">
                            {formatAddress(startLocation)}
                          </span>
                        </div>
                        <button
                          onClick={() => setStartLocation(null)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <FiX size={16} />
                        </button>
                      </div>
                    )}
                    {endLocation && (
                      <div className="flex items-center justify-between p-2 bg-white rounded border border-gray-200">
                        <div className="flex items-center">
                          <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs font-medium">B</div>
                          <span className="ml-2 text-sm text-gray-700 truncate">
                            {formatAddress(endLocation)}
                          </span>
                        </div>
                        <button
                          onClick={() => setEndLocation(null)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <FiX size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Panel */}
          <AnimatePresence>
              {(startLocation || endLocation || route) && (
              <motion.div 
                className="absolute bottom-4 left-4 right-4 z-10"
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              >
                <div className="bg-white rounded-xl shadow-xl overflow-hidden max-w-4xl mx-auto">
                  {!route ? (
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium text-gray-900">Route Details</h3>
                        <button
                          onClick={calculateRoute}
                          disabled={!startLocation || !endLocation}
                          className={`px-4 py-2 rounded-md text-white text-sm font-medium ${
                            startLocation && endLocation
                              ? 'bg-blue-600 hover:bg-blue-700'
                              : 'bg-gray-400 cursor-not-allowed'
                          }`}
                        >
                          Calculate Route
                        </button>
                      </div>
                      <div className="mt-4 space-y-2">
                        <div className="flex items-center text-sm text-gray-500">
                          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-medium mr-2">A</div>
                          <span className="truncate">
                            {startLocation ? formatAddress(startLocation) : 'Choose starting point'}
                          </span>
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs font-medium mr-2">B</div>
                          <span className="truncate">
                            {endLocation ? formatAddress(endLocation) : 'Choose destination'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-200">
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-lg font-medium text-gray-900">Ambulance Dispatch</h3>
                            <p className="text-sm text-gray-500">
                              {formatAddress(startLocation!)} → {formatAddress(endLocation!)}
                            </p>
                          </div>
                          <div className="flex space-x-2">
                            {!isSimulating ? (
                              <button
                                onClick={startSimulation}
                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-sm font-medium flex items-center"
                              >
                                <FiNavigation className="mr-2" /> Start Simulation
                              </button>
                            ) : (
                              <button
                                onClick={pauseSimulation}
                                className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-md text-sm font-medium flex items-center"
                              >
                                <FiClock className="mr-2" /> Pause
                              </button>
                            )}
                            <button
                              onClick={reset}
                              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                              Reset
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-gray-50">
                        <div className="flex items-center justify-between mb-3">
                          <div className="text-sm font-medium text-gray-900">
                            {isSimulating ? 'En Route' : 'Route Summary'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {(route.distance / 1000).toFixed(1)} km • {formatTime(route.duration / 60)}
                          </div>
                        </div>

                        <div className="relative pt-1">
                          <div className="flex mb-2 items-center justify-between">
                            <div>
                              <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-200">
                                {isSimulating ? 'In Progress' : 'Ready'}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-semibold inline-block text-blue-600">
                                {Math.round(progress)}%
                              </span>
                            </div>
                          </div>
                          <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-200">
                            <div
                              style={{ width: `${progress}%` }}
                              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500 transition-all duration-500 ease-in-out"
                            ></div>
                          </div>
                        </div>

                        {isSimulating && (
                          <div className="mt-4 p-3 bg-white rounded-lg border border-gray-200">
                            <div className="flex items-start">
                              <div className="flex-shrink-0 pt-0.5">
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                  <FiNavigation size={16} className="transform" style={{ transform: `rotate(${getRotationAngle() - 90}deg)` }} />
                                </div>
                              </div>
                              <div className="ml-3 flex-1">
                                <p className="text-sm font-medium text-gray-900">
                                  {route.steps[activeStep]?.instruction || 'Continue on current route'}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">
                                  On {route.steps[activeStep]?.name || 'current road'}
                                </p>
                                <div className="mt-2 text-xs text-gray-500 flex items-center">
                                  <FiClock className="mr-1" size={12} />
                                  ETA: {getETA(route.duration * (1 - progress / 100))}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="bg-white p-4">
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Turn-by-Turn</h4>
                        <div className="space-y-3">
                          {route.steps.map((step, index) => (
                            <div 
                              key={index} 
                              className={`flex items-start p-2 rounded-md ${
                                isSimulating && index === activeStep ? 'bg-blue-50 border border-blue-100' : ''
                              }`}
                            >
                              <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                                isSimulating && index === activeStep 
                                  ? 'bg-blue-100 text-blue-700' 
                                  : 'bg-gray-100 text-gray-500'
                              }`}>
                                {index + 1}
                              </div>
                              <div className="ml-3">
                                <p className="text-sm text-gray-900">{step.instruction}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {step.name} • {(step.distance).toFixed(0)} m • {formatTime(step.duration / 60)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Notifications Panel */}
          <AnimatePresence>
            {activeTab === 'alerts' && (
              <motion.div 
                className="absolute top-20 right-4 w-80 bg-white rounded-xl shadow-xl z-20 overflow-hidden"
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 100, opacity: 0 }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              >
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">Alerts</h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {notifications.filter(n => !n.read).length} New
                    </span>
                  </div>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length > 0 ? (
                    <ul className="divide-y divide-gray-200">
                      {notifications.map((notification) => (
                        <li 
                          key={notification.id} 
                          className={`p-4 hover:bg-gray-50 cursor-pointer ${!notification.read ? 'bg-blue-50' : ''}`}
                          onClick={() => toggleNotificationRead(notification.id)}
                        >
                          <div className="flex items-start">
                            <div className="flex-shrink-0 pt-0.5">
                              <div className={`w-2 h-2 rounded-full ${!notification.read ? 'bg-blue-500' : 'bg-transparent'}`}></div>
                            </div>
                            <div className="ml-3 flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {notification.message}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {notification.time}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="p-4 text-center text-sm text-gray-500">
                      No new notifications
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default MapSearchNew;
