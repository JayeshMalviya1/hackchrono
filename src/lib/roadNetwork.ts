/**
 * Road Network Graph for Chandigarh
 * Contains actual locations and road connections with distances
 */

export interface Location {
  id: string;
  name: string;
  coordinates: [number, number]; // [lat, lng]
  type: 'hospital' | 'sector' | 'landmark' | 'emergency';
}

export interface RoadConnection {
  from: string;
  to: string;
  distance: number; // in meters
  travelTime: number; // in seconds (at average speed)
}

// Key locations in Chandigarh with actual coordinates
export const CHANDIGARH_LOCATIONS: Record<string, Location> = {
  // Hospitals
  'pgimer': {
    id: 'pgimer',
    name: 'PGIMER',
    coordinates: [30.7640, 76.7750],
    type: 'hospital',
  },
  'gmch32': {
    id: 'gmch32',
    name: 'GMCH-32',
    coordinates: [30.7280, 76.7790],
    type: 'hospital',
  },
  'gmsh16': {
    id: 'gmsh16',
    name: 'GMSH-16',
    coordinates: [30.7500, 76.7880],
    type: 'hospital',
  },
  
  // Major Sectors
  'sector1': {
    id: 'sector1',
    name: 'Sector 1',
    coordinates: [30.7280, 76.7600],
    type: 'sector',
  },
  'sector4': {
    id: 'sector4',
    name: 'Sector 4',
    coordinates: [30.7333, 76.7794],
    type: 'sector',
  },
  'sector8': {
    id: 'sector8',
    name: 'Sector 8',
    coordinates: [30.7450, 76.7900],
    type: 'sector',
  },
  'sector9': {
    id: 'sector9',
    name: 'Sector 9',
    coordinates: [30.7410, 76.7820],
    type: 'sector',
  },
  'sector11': {
    id: 'sector11',
    name: 'Sector 11',
    coordinates: [30.7350, 76.7700],
    type: 'sector',
  },
  'sector16': {
    id: 'sector16',
    name: 'Sector 16',
    coordinates: [30.7500, 76.7750],
    type: 'sector',
  },
  'sector17': {
    id: 'sector17',
    name: 'Sector 17',
    coordinates: [30.7410, 76.7850],
    type: 'landmark',
  },
  'sector22': {
    id: 'sector22',
    name: 'Sector 22',
    coordinates: [30.7480, 76.7740],
    type: 'sector',
  },
  'sector26': {
    id: 'sector26',
    name: 'Sector 26',
    coordinates: [30.7200, 76.7700],
    type: 'sector',
  },
  'sector35': {
    id: 'sector35',
    name: 'Sector 35',
    coordinates: [30.7150, 76.7650],
    type: 'sector',
  },
  'sector43': {
    id: 'sector43',
    name: 'Sector 43',
    coordinates: [30.7100, 76.7550],
    type: 'sector',
  },
  
  // Emergency Points
  'fire_station_17': {
    id: 'fire_station_17',
    name: 'Fire Station Sector 17',
    coordinates: [30.7400, 76.7850],
    type: 'emergency',
  },
  'police_station_11': {
    id: 'police_station_11',
    name: 'Police Station Sector 11',
    coordinates: [30.7360, 76.7680],
    type: 'emergency',
  },
};

// Road network connections (bidirectional roads)
// Comprehensive network ensuring all locations are connected
export const ROAD_NETWORK: RoadConnection[] = [
  // Main arterial roads (East-West)
  { from: 'sector1', to: 'sector4', distance: 800, travelTime: 120 },
  { from: 'sector4', to: 'sector9', distance: 1200, travelTime: 180 },
  { from: 'sector9', to: 'sector17', distance: 600, travelTime: 90 },
  { from: 'sector17', to: 'sector8', distance: 800, travelTime: 120 },
  { from: 'sector8', to: 'sector16', distance: 900, travelTime: 135 },
  { from: 'sector16', to: 'sector22', distance: 500, travelTime: 75 },
  
  // North-South connections
  { from: 'sector1', to: 'sector11', distance: 1100, travelTime: 165 },
  { from: 'sector11', to: 'sector4', distance: 700, travelTime: 105 },
  { from: 'sector4', to: 'sector26', distance: 1500, travelTime: 225 },
  { from: 'sector26', to: 'sector35', distance: 800, travelTime: 120 },
  { from: 'sector35', to: 'sector43', distance: 1200, travelTime: 180 },
  
  // Hospital connections - PGIMER
  { from: 'sector16', to: 'pgimer', distance: 700, travelTime: 105 },
  { from: 'sector22', to: 'pgimer', distance: 400, travelTime: 60 },
  { from: 'sector9', to: 'pgimer', distance: 1300, travelTime: 195 },
  { from: 'sector8', to: 'pgimer', distance: 1100, travelTime: 165 },
  
  // Hospital connections - GMCH-32
  { from: 'sector4', to: 'gmch32', distance: 900, travelTime: 135 },
  { from: 'sector1', to: 'gmch32', distance: 600, travelTime: 90 },
  { from: 'gmch32', to: 'sector26', distance: 900, travelTime: 135 },
  { from: 'gmch32', to: 'sector11', distance: 800, travelTime: 120 },
  
  // Hospital connections - GMSH-16
  { from: 'sector9', to: 'gmsh16', distance: 1000, travelTime: 150 },
  { from: 'sector8', to: 'gmsh16', distance: 700, travelTime: 105 },
  { from: 'sector16', to: 'gmsh16', distance: 500, travelTime: 75 },
  { from: 'sector17', to: 'gmsh16', distance: 900, travelTime: 135 },
  
  // Cross connections for better routing
  { from: 'sector11', to: 'sector9', distance: 900, travelTime: 135 },
  { from: 'sector9', to: 'sector16', distance: 1100, travelTime: 165 },
  { from: 'sector4', to: 'sector17', distance: 1000, travelTime: 150 },
  { from: 'sector11', to: 'sector26', distance: 1400, travelTime: 210 },
  { from: 'sector1', to: 'sector35', distance: 1800, travelTime: 270 },
  { from: 'sector8', to: 'sector22', distance: 600, travelTime: 90 },
  
  // Emergency station connections
  { from: 'sector11', to: 'police_station_11', distance: 200, travelTime: 30 },
  { from: 'sector17', to: 'fire_station_17', distance: 150, travelTime: 22 },
  { from: 'sector4', to: 'police_station_11', distance: 900, travelTime: 135 },
  { from: 'sector9', to: 'fire_station_17', distance: 500, travelTime: 75 },
  
  // Additional connections to ensure full connectivity
  { from: 'sector1', to: 'sector9', distance: 1600, travelTime: 240 },
  { from: 'sector4', to: 'sector8', distance: 1400, travelTime: 210 },
  { from: 'sector11', to: 'sector17', distance: 1100, travelTime: 165 },
  { from: 'sector26', to: 'sector43', distance: 1800, travelTime: 270 },
  { from: 'sector1', to: 'sector26', distance: 2000, travelTime: 300 },
  
  // Connect all hospitals to each other (ambulance transfer routes)
  { from: 'pgimer', to: 'gmsh16', distance: 800, travelTime: 120 },
  { from: 'gmsh16', to: 'gmch32', distance: 1500, travelTime: 225 },
  { from: 'pgimer', to: 'gmch32', distance: 1800, travelTime: 270 },
  
  // Connect emergency stations to hospitals
  { from: 'police_station_11', to: 'gmch32', distance: 700, travelTime: 105 },
  { from: 'fire_station_17', to: 'gmsh16', distance: 800, travelTime: 120 },
  { from: 'fire_station_17', to: 'pgimer', distance: 1200, travelTime: 180 },
  
  // Additional sector interconnections
  { from: 'sector22', to: 'sector8', distance: 600, travelTime: 90 },
  { from: 'sector35', to: 'sector11', distance: 1300, travelTime: 195 },
  { from: 'sector43', to: 'sector1', distance: 2200, travelTime: 330 },
];

/**
 * Build adjacency list representation of the road network
 */
export function buildRoadGraph(): Map<string, Map<string, { distance: number; travelTime: number }>> {
  const graph = new Map<string, Map<string, { distance: number; travelTime: number }>>();
  
  // Initialize all nodes
  Object.keys(CHANDIGARH_LOCATIONS).forEach(locationId => {
    graph.set(locationId, new Map());
  });
  
  // Add edges (bidirectional)
  ROAD_NETWORK.forEach(connection => {
    // Forward direction
    if (!graph.has(connection.from)) {
      graph.set(connection.from, new Map());
    }
    graph.get(connection.from)!.set(connection.to, {
      distance: connection.distance,
      travelTime: connection.travelTime,
    });
    
    // Reverse direction (bidirectional roads)
    if (!graph.has(connection.to)) {
      graph.set(connection.to, new Map());
    }
    graph.get(connection.to)!.set(connection.from, {
      distance: connection.distance,
      travelTime: connection.travelTime,
    });
  });
  
  return graph;
}

/**
 * Get all neighbors of a location
 */
export function getNeighbors(locationId: string): string[] {
  const graph = buildRoadGraph();
  const neighbors = graph.get(locationId);
  return neighbors ? Array.from(neighbors.keys()) : [];
}

/**
 * Calculate straight-line distance between two coordinates (Haversine formula)
 * Used as heuristic for A* algorithm
 */
export function calculateDistance(coord1: [number, number], coord2: [number, number]): number {
  const R = 6371000; // Earth's radius in meters
  const lat1 = coord1[0] * Math.PI / 180;
  const lat2 = coord2[0] * Math.PI / 180;
  const deltaLat = (coord2[0] - coord1[0]) * Math.PI / 180;
  const deltaLng = (coord2[1] - coord1[1]) * Math.PI / 180;
  
  const a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
            Math.cos(lat1) * Math.cos(lat2) *
            Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c;
}
