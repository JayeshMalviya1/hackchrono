import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { searchLocation, reverseGeocode, formatAddress } from '@/lib/geocoding';
import { getOSRMRoute } from '@/lib/osrmRouting';

// Fix for default marker icons in Next.js
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const ambulanceIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3261/3261671.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

// Default view for Chandigarh
const CHANDIGARH_COORDS: [number, number] = [30.7333, 76.7794];
const ZOOM_LEVEL = 12;

interface Location {
  display_name: string;
  lat: number;
  lon: number;
  address?: any;
}

interface Route {
  geometry: [number, number][];
  distance: number;
  duration: number;
}

const MapSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [startLocation, setStartLocation] = useState<Location | null>(null);
  const [endLocation, setEndLocation] = useState<Location | null>(null);
  const [searchResults, setSearchResults] = useState<Location[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [route, setRoute] = useState<Route | null>(null);
  const [currentPosition, setCurrentPosition] = useState<[number, number] | null>(null);
  const [progress, setProgress] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);

  // Load user's current location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentPosition([position.coords.latitude, position.coords.longitude]);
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
    if (query.length < 3) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        setIsSearching(true);
        // Search in Chandigarh area (rough bounding box)
        const results = await searchLocation(query, {
          viewbox([76.7, 30.6, 76.9, 30.8]),
          limit: 5,
        });
        
        setSearchResults(results.map((result: any) => ({
          display_name: result.display_name,
          lat: parseFloat(result.lat),
          lon: parseFloat(result.lon),
          address: result.address,
        })));
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsSearching(false);
      }
    }, 500);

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
  };

  // Calculate route between two points
  const calculateRoute = async () => {
    if (!startLocation || !endLocation) return;

    try {
      const route = await getOSRMRoute(
        [startLocation.lat, startLocation.lon],
        [endLocation.lat, endLocation.lon]
      );

      if (route) {
        setRoute({
          geometry: route.geometry,
          distance: route.distance,
          duration: route.duration,
        });
        setProgress(0);
      }
    } catch (error) {
      console.error('Error calculating route:', error);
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
    }, 100); // Update position every 100ms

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

  // Reset everything
  const reset = () => {
    setStartLocation(null);
    setEndLocation(null);
    setRoute(null);
    setProgress(0);
    setIsSimulating(false);
  };

  // Get map bounds to fit all markers
  const getMapBounds = () => {
    const bounds: [number, number][] = [];
    
    if (startLocation) bounds.push([startLocation.lat, startLocation.lon]);
    if (endLocation) bounds.push([endLocation.lat, endLocation.lon]);
    if (currentPosition) bounds.push(currentPosition);
    
    return bounds.length > 0 ? bounds : [CHANDIGARH_COORDS];
  };

  return (
    <div className="relative h-screen w-full">
      {/* Search Bar */}
      <div className="absolute top-4 left-4 z-[1000] w-96 bg-white p-4 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold mb-4">Ambulance Dispatch</h2>
        
        {/* Start Location */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Location
          </label>
          <div className="relative">
            <input
              type="text"
              value={startLocation ? formatAddress(startLocation) : query}
              onChange={(e) => {
                if (!startLocation) setQuery(e.target.value);
              }}
              onFocus={() => setSearchResults([])}
              placeholder="Enter start location"
              className="w-full p-2 border rounded-md"
              disabled={!!startLocation}
            />
            {startLocation && (
              <button
                onClick={() => setStartLocation(null)}
                className="absolute right-2 top-2 text-gray-500 hover:text-red-500"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* End Location */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Destination
          </label>
          <div className="relative">
            <input
              type="text"
              value={endLocation ? formatAddress(endLocation) : query}
              onChange={(e) => {
                if (!endLocation) setQuery(e.target.value);
              }}
              onFocus={() => setSearchResults([])}
              placeholder="Enter destination"
              className="w-full p-2 border rounded-md"
              disabled={!!endLocation}
            />
            {endLocation && (
              <button
                onClick={() => setEndLocation(null)}
                className="absolute right-2 top-2 text-gray-500 hover:text-red-500"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-y-auto">
            {searchResults.map((result, index) => (
              <div
                key={index}
                className="p-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => handleLocationSelect(result, !endLocation)}
              >
                <div className="font-medium">{result.address?.road || 'Unnamed Road'}</div>
                <div className="text-sm text-gray-600">
                  {[result.address?.suburb, result.address?.city, result.address?.state, result.address?.postcode]
                    .filter(Boolean)
                    .join(', ')}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-2 mt-4">
          <button
            onClick={calculateRoute}
            disabled={!startLocation || !endLocation || isSimulating}
            className={`px-4 py-2 rounded-md text-white ${
              startLocation && endLocation && !isSimulating
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            Calculate Route
          </button>
          
          <button
            onClick={startSimulation}
            disabled={!route || isSimulating}
            className={`px-4 py-2 rounded-md text-white ${
              route && !isSimulating
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            {isSimulating ? 'Simulating...' : 'Start Simulation'}
          </button>
          
          <button
            onClick={reset}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
          >
            Reset
          </button>
        </div>

        {/* Route Info */}
        {route && (
          <div className="mt-4 p-3 bg-gray-50 rounded-md">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">Distance:</span>
              <span>{(route.distance / 1000).toFixed(2)} km</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">Estimated Time:</span>
              <span>{Math.ceil(route.duration / 60)} minutes</span>
            </div>
            {isSimulating && (
              <div className="mt-2">
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div className="text-right text-xs text-gray-500 mt-1">
                  {Math.round(progress)}% complete
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Map */}
      {currentPosition && (
        <div className="h-full w-full">
          <MapContainer
            center={currentPosition}
            zoom={ZOOM_LEVEL}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {/* Current Position */}
            <Marker position={currentPosition} icon={defaultIcon}>
              <Popup>Your current location</Popup>
            </Marker>

            {/* Start Location */}
            {startLocation && (
              <Marker
                position={[startLocation.lat, startLocation.lon]}
                icon={L.icon({
                  iconUrl: 'https://cdn-icons-png.flaticon.com/512/447/447031.png',
                  iconSize: [32, 32],
                  iconAnchor: [16, 32],
                })}
              >
                <Popup>
                  <div>
                    <div className="font-bold">Start Point</div>
                    <div>{formatAddress(startLocation)}</div>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* End Location */}
            {endLocation && (
              <Marker
                position={[endLocation.lat, endLocation.lon]}
                icon={L.icon({
                  iconUrl: 'https://cdn-icons-png.flaticon.com/512/447/447243.png',
                  iconSize: [32, 32],
                  iconAnchor: [16, 32],
                })}
              >
                <Popup>
                  <div>
                    <div className="font-bold">Destination</div>
                    <div>{formatAddress(endLocation)}</div>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Route */}
            {route && (
              <>
                <Polyline
                  positions={route.geometry}
                  pathOptions={{ color: '#3b82f6', weight: 5, opacity: 0.7 }}
                />
                
                {/* Ambulance Marker */}
                {isSimulating && getCurrentPosition() && (
                  <Marker position={getCurrentPosition()!} icon={ambulanceIcon}>
                    <Popup>Ambulance</Popup>
                  </Marker>
                )}
              </>
            )}
          </MapContainer>
        </div>
      )}
    </div>
  );
};

export default MapSearch;
