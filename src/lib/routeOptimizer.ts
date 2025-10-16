/**
 * Route Optimization using Dijkstra's Algorithm
 * Finds the shortest path between two locations in Chandigarh's road network
 */

import { 
  buildRoadGraph, 
  CHANDIGARH_LOCATIONS, 
  calculateDistance,
  type Location 
} from './roadNetwork';

export interface RouteResult {
  path: string[]; // Array of location IDs
  coordinates: [number, number][]; // Array of [lat, lng] coordinates
  totalDistance: number; // in meters
  totalTime: number; // in seconds
  waypoints: {
    id: string;
    name: string;
    coordinates: [number, number];
    distanceFromStart: number;
    timeFromStart: number;
  }[];
}

/**
 * Priority Queue implementation for Dijkstra's algorithm
 */
class PriorityQueue<T> {
  private items: { element: T; priority: number }[] = [];

  enqueue(element: T, priority: number): void {
    const item = { element, priority };
    let added = false;

    for (let i = 0; i < this.items.length; i++) {
      if (item.priority < this.items[i].priority) {
        this.items.splice(i, 0, item);
        added = true;
        break;
      }
    }

    if (!added) {
      this.items.push(item);
    }
  }

  dequeue(): T | undefined {
    return this.items.shift()?.element;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

/**
 * Dijkstra's Algorithm implementation
 * Finds the shortest path between start and end locations
 */
export function dijkstra(startId: string, endId: string): RouteResult | null {
  const graph = buildRoadGraph();
  
  // Validate start and end locations
  if (!CHANDIGARH_LOCATIONS[startId]) {
    console.error(`❌ Invalid start location: ${startId}`);
    return null;
  }
  
  if (!CHANDIGARH_LOCATIONS[endId]) {
    console.error(`❌ Invalid end location: ${endId}`);
    return null;
  }
  
  console.log(`🔍 Finding route from ${CHANDIGARH_LOCATIONS[startId].name} to ${CHANDIGARH_LOCATIONS[endId].name}`);
  console.log(`Graph has ${graph.size} nodes`);
  console.log(`Start node has ${graph.get(startId)?.size || 0} neighbors`);
  console.log(`End node has ${graph.get(endId)?.size || 0} neighbors`);

  // Initialize distances and previous nodes
  const distances = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const visited = new Set<string>();
  const pq = new PriorityQueue<string>();

  // Set initial distances
  Object.keys(CHANDIGARH_LOCATIONS).forEach(locationId => {
    distances.set(locationId, Infinity);
    previous.set(locationId, null);
  });
  distances.set(startId, 0);
  pq.enqueue(startId, 0);

  // Main Dijkstra loop
  while (!pq.isEmpty()) {
    const currentId = pq.dequeue();
    if (!currentId) break;

    // If we reached the destination, we can stop
    if (currentId === endId) break;

    // Skip if already visited
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const currentDistance = distances.get(currentId) || Infinity;
    const neighbors = graph.get(currentId);

    if (!neighbors) continue;

    // Check all neighbors
    neighbors.forEach((edgeData, neighborId) => {
      if (visited.has(neighborId)) return;

      const newDistance = currentDistance + edgeData.distance;
      const oldDistance = distances.get(neighborId) || Infinity;

      if (newDistance < oldDistance) {
        distances.set(neighborId, newDistance);
        previous.set(neighborId, currentId);
        pq.enqueue(neighborId, newDistance);
      }
    });
  }

  // Reconstruct path
  const path: string[] = [];
  let current: string | null = endId;

  while (current !== null) {
    path.unshift(current);
    current = previous.get(current) || null;
  }

  // If path doesn't start with startId, no path was found
  if (path[0] !== startId) {
    console.error(`❌ No path found from ${CHANDIGARH_LOCATIONS[startId].name} to ${CHANDIGARH_LOCATIONS[endId].name}`);
    console.error(`Path reconstruction failed. Path: ${path.join(' -> ')}`);
    console.error(`Visited ${visited.size} nodes during search`);
    
    // Check if end was even visited
    if (!visited.has(endId)) {
      console.error(`❌ Destination ${CHANDIGARH_LOCATIONS[endId].name} was never reached - graph may be disconnected`);
    }
    
    return null;
  }
  
  console.log(`✅ Route found! Path: ${path.map(id => CHANDIGARH_LOCATIONS[id].name).join(' → ')}`);

  // Calculate route details
  return buildRouteResult(path, graph);
}

/**
 * Build detailed route result from path
 */
function buildRouteResult(
  path: string[], 
  graph: Map<string, Map<string, { distance: number; travelTime: number }>>
): RouteResult {
  const coordinates: [number, number][] = [];
  const waypoints: RouteResult['waypoints'] = [];
  let totalDistance = 0;
  let totalTime = 0;

  path.forEach((locationId, index) => {
    const location = CHANDIGARH_LOCATIONS[locationId];
    coordinates.push(location.coordinates);

    // Calculate distance and time from start
    if (index > 0) {
      const prevLocationId = path[index - 1];
      const edgeData = graph.get(prevLocationId)?.get(locationId);
      
      if (edgeData) {
        totalDistance += edgeData.distance;
        totalTime += edgeData.travelTime;
      }
    }

    waypoints.push({
      id: locationId,
      name: location.name,
      coordinates: location.coordinates,
      distanceFromStart: totalDistance,
      timeFromStart: totalTime,
    });
  });

  return {
    path,
    coordinates,
    totalDistance,
    totalTime,
    waypoints,
  };
}

/**
 * Find nearest hospital from a given location
 */
export function findNearestHospital(fromLocationId: string): RouteResult | null {
  const hospitals = Object.keys(CHANDIGARH_LOCATIONS).filter(
    id => CHANDIGARH_LOCATIONS[id].type === 'hospital'
  );

  let shortestRoute: RouteResult | null = null;
  let shortestDistance = Infinity;

  hospitals.forEach(hospitalId => {
    const route = dijkstra(fromLocationId, hospitalId);
    if (route && route.totalDistance < shortestDistance) {
      shortestDistance = route.totalDistance;
      shortestRoute = route;
    }
  });

  return shortestRoute;
}

/**
 * Generate intermediate waypoints along the route for smooth animation
 * Interpolates points between major waypoints
 */
export function generateSmoothPath(
  coordinates: [number, number][], 
  pointsPerSegment: number = 10
): [number, number][] {
  const smoothPath: [number, number][] = [];

  for (let i = 0; i < coordinates.length - 1; i++) {
    const start = coordinates[i];
    const end = coordinates[i + 1];

    // Add interpolated points
    for (let j = 0; j < pointsPerSegment; j++) {
      const t = j / pointsPerSegment;
      const lat = start[0] + (end[0] - start[0]) * t;
      const lng = start[1] + (end[1] - start[1]) * t;
      smoothPath.push([lat, lng]);
    }
  }

  // Add final point
  smoothPath.push(coordinates[coordinates.length - 1]);

  return smoothPath;
}

/**
 * Calculate estimated arrival time
 */
export function calculateETA(route: RouteResult, currentSpeed: number = 40): string {
  // currentSpeed in km/h, convert to m/s
  const speedMs = (currentSpeed * 1000) / 3600;
  const timeSeconds = route.totalDistance / speedMs;
  const minutes = Math.ceil(timeSeconds / 60);

  if (minutes < 60) {
    return `${minutes} min`;
  } else {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}min`;
  }
}

/**
 * Get route statistics
 */
export function getRouteStats(route: RouteResult) {
  return {
    distance: `${(route.totalDistance / 1000).toFixed(1)} km`,
    duration: `${Math.ceil(route.totalTime / 60)} min`,
    waypoints: route.waypoints.length,
    avgSpeed: `${Math.round((route.totalDistance / route.totalTime) * 3.6)} km/h`,
  };
}

/**
 * Find alternative routes (using different intermediate points)
 */
export function findAlternativeRoutes(
  startId: string, 
  endId: string, 
  maxAlternatives: number = 2
): RouteResult[] {
  const routes: RouteResult[] = [];
  
  // Primary route
  const primaryRoute = dijkstra(startId, endId);
  if (primaryRoute) {
    routes.push(primaryRoute);
  }

  // Try to find alternatives through different intermediate points
  const allLocations = Object.keys(CHANDIGARH_LOCATIONS);
  const intermediatePoints = allLocations.filter(
    id => id !== startId && id !== endId && 
    !primaryRoute?.path.includes(id)
  );

  for (let i = 0; i < Math.min(maxAlternatives, intermediatePoints.length); i++) {
    const intermediateId = intermediatePoints[i];
    const route1 = dijkstra(startId, intermediateId);
    const route2 = dijkstra(intermediateId, endId);

    if (route1 && route2) {
      // Combine routes
      const combinedPath = [...route1.path.slice(0, -1), ...route2.path];
      const graph = buildRoadGraph();
      const alternativeRoute = buildRouteResult(combinedPath, graph);
      
      // Only add if it's reasonably different from primary route
      if (alternativeRoute.totalDistance < primaryRoute!.totalDistance * 1.5) {
        routes.push(alternativeRoute);
      }
    }
  }

  return routes;
}
