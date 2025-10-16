/**
 * OSRM (Open Source Routing Machine) Integration
 * Uses real OpenStreetMap data to calculate actual road routes
 * Free API - No key required
 */

export interface OSRMRoute {
  distance: number; // in meters
  duration: number; // in seconds
  geometry: [number, number][]; // Array of [lat, lng] coordinates along actual roads
  legs: {
    distance: number;
    duration: number;
    steps: {
      distance: number;
      duration: number;
      geometry: [number, number][];
      name: string;
      mode: string;
    }[];
  }[];
}

interface OSRMGeometry {
  coordinates: number[][];
  type: string;
}

export interface OSRMResponse {
  code: string;
  routes: Array<{
    distance: number;
    duration: number;
    geometry: OSRMGeometry;
    legs: Array<{
      distance: number;
      duration: number;
      steps: Array<{
        distance: number;
        duration: number;
        geometry?: OSRMGeometry;
        name?: string;
        mode?: string;
      }>;
    }>;
  }>;
  waypoints: {
    hint: string;
    distance: number;
    name: string;
    location: [number, number];
  }[];
}

/**
 * Fetch route from OSRM using real OpenStreetMap data
 * @param startCoords [lat, lng] of start location
 * @param endCoords [lat, lng] of end location
 * @returns Route with actual road geometry
 */
export async function getOSRMRoute(
  startCoords: [number, number],
  endCoords: [number, number]
): Promise<OSRMRoute | null> {
  try {
    // OSRM expects coordinates as lng,lat (not lat,lng!)
    const startLngLat = `${startCoords[1]},${startCoords[0]}`;
    const endLngLat = `${endCoords[1]},${endCoords[0]}`;
    
    // Using public OSRM demo server
    // For production, consider hosting your own OSRM instance
    const base = `https://router.project-osrm.org`;
    const url = `${base}/route/v1/driving/${startLngLat};${endLngLat}?overview=full&geometries=geojson&steps=true&alternatives=true&annotations=false`;
    
    console.log(`🗺️ Fetching real route from OSRM...`);
    console.log(`Start: ${startCoords[0]}, ${startCoords[1]}`);
    console.log(`End: ${endCoords[0]}, ${endCoords[1]}`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`OSRM API error: ${response.status}`);
      return null;
    }
    
    const data: OSRMResponse = await response.json();
    
    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      console.warn('No route found by OSRM on first attempt. Snapping to nearest roads and retrying...');
      // Try snapping both points to nearest routable road and retry
      const snap = async (coords: [number, number]): Promise<[number, number] | null> => {
        try {
          const nearestUrl = `${base}/nearest/v1/driving/${coords[1]},${coords[0]}?number=1`;
          const res = await fetch(nearestUrl);
          if (!res.ok) return null;
          const nearest = await res.json();
          const snapped = nearest?.waypoints?.[0]?.location as [number, number] | undefined; // [lng, lat]
          return snapped ? [snapped[1], snapped[0]] : null; // -> [lat, lng]
        } catch {
          return null;
        }
      };

      const snappedStart = await snap(startCoords);
      const snappedEnd = await snap(endCoords);
      if (snappedStart && snappedEnd) {
        const retry = await getOSRMRoute(snappedStart, snappedEnd);
        if (retry) return retry;
      }
      console.error('No route found by OSRM after snapping');
      return null;
    }
    
    // Choose the fastest route among alternatives
    const route = data.routes.slice().sort((a, b) => a.duration - b.duration)[0];
    
    // Convert GeoJSON coordinates [lng, lat] to [lat, lng]
    const geometry: [number, number][] = route.geometry.coordinates.map(
      (coord: number[]) => [coord[1], coord[0]] as [number, number]
    );
    
    console.log(`✅ OSRM route found:`);
    console.log(`  Distance: ${(route.distance / 1000).toFixed(2)} km`);
    console.log(`  Duration: ${Math.round(route.duration / 60)} minutes`);
    console.log(`  Geometry points: ${geometry.length}`);
    
    const mapped: OSRMRoute = {
      distance: route.distance,
      duration: route.duration,
      geometry,
      legs: route.legs.map(leg => ({
        distance: leg.distance,
        duration: leg.duration,
        steps: leg.steps.map(step => ({
          distance: step.distance,
          duration: step.duration,
          geometry: step.geometry?.coordinates?.map(
            (coord: number[]) => [coord[1], coord[0]] as [number, number]
          ) || [],
          name: step.name || 'Unnamed road',
          mode: step.mode || 'driving',
        })),
      })),
    };

    // Fallback: if OSRM suppressed steps geometry, synthesize high-level steps from overall geometry
    if (mapped.legs.length && mapped.legs[0].steps.every(s => s.geometry.length === 0)) {
      const coarse: { distance: number; duration: number; geometry: [number, number][]; name: string; mode: string }[] = [];
      const chunk = Math.max(10, Math.floor(geometry.length / 10));
      for (let i = 0; i < geometry.length - 1; i += chunk) {
        const slice = geometry.slice(i, Math.min(i + chunk + 1, geometry.length));
        coarse.push({
          distance: route.distance / Math.ceil(geometry.length / chunk),
          duration: route.duration / Math.ceil(geometry.length / chunk),
          geometry: slice,
          name: 'Road segment',
          mode: 'driving',
        });
      }
      mapped.legs[0].steps = coarse as any;
    }

    return mapped;
  } catch (error) {
    console.error('Error fetching OSRM route:', error);
    return null;
  }
}

/**
 * Get route with multiple waypoints
 */
export async function getOSRMRouteWithWaypoints(
  coordinates: [number, number][]
): Promise<OSRMRoute | null> {
  try {
    if (coordinates.length < 2) {
      console.error('Need at least 2 coordinates for routing');
      return null;
    }
    
    // Convert to lng,lat format
    const coordsString = coordinates
      .map(coord => `${coord[1]},${coord[0]}`)
      .join(';');
    
    const url = `https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson&steps=true`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`OSRM API error: ${response.status}`);
      return null;
    }
    
    const data: OSRMResponse = await response.json();
    
    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      console.error('No route found by OSRM');
      return null;
    }
    
    const route = data.routes[0];
    
    // Convert GeoJSON coordinates [lng, lat] to [lat, lng]
    const geometry: [number, number][] = route.geometry.coordinates.map(
      (coord: number[]) => [coord[1], coord[0]] as [number, number]
    );
    
    return {
      distance: route.distance,
      duration: route.duration,
      geometry,
      legs: route.legs.map(leg => ({
        distance: leg.distance,
        duration: leg.duration,
        steps: leg.steps.map(step => ({
          distance: step.distance,
          duration: step.duration,
          geometry: step.geometry?.coordinates?.map(
            (coord: number[]) => [coord[1], coord[0]] as [number, number]
          ) || [],
          name: step.name || 'Unnamed road',
          mode: step.mode || 'driving',
        })),
      })),
    };
  } catch (error) {
    console.error('Error fetching OSRM route:', error);
    return null;
  }
}

/**
 * Calculate ETA based on route duration and current speed
 */
export function calculateETAFromRoute(route: OSRMRoute, speedKmh: number = 40): string {
  // Use actual route duration from OSRM
  const minutes = Math.ceil(route.duration / 60);
  
  if (minutes < 60) {
    return `${minutes} min`;
  } else {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}min`;
  }
}

/**
 * Get route statistics from OSRM route
 */
export function getOSRMRouteStats(route: OSRMRoute) {
  return {
    distance: `${(route.distance / 1000).toFixed(1)} km`,
    duration: `${Math.ceil(route.duration / 60)} min`,
    waypoints: route.geometry.length,
    avgSpeed: `${Math.round((route.distance / route.duration) * 3.6)} km/h`,
  };
}

/**
 * Simplify route geometry for smoother animation
 * Reduces number of points while maintaining route shape
 */
export function simplifyRouteGeometry(
  geometry: [number, number][],
  tolerance: number = 0.0001
): [number, number][] {
  if (geometry.length <= 2) return geometry;
  
  // Douglas-Peucker algorithm for line simplification
  const getPerpendicularDistance = (
    point: [number, number],
    lineStart: [number, number],
    lineEnd: [number, number]
  ): number => {
    const [x, y] = point;
    const [x1, y1] = lineStart;
    const [x2, y2] = lineEnd;
    
    const A = x - x1;
    const B = y - y1;
    const C = x2 - x1;
    const D = y2 - y1;
    
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    const param = lenSq !== 0 ? dot / lenSq : -1;
    
    let xx, yy;
    
    if (param < 0) {
      xx = x1;
      yy = y1;
    } else if (param > 1) {
      xx = x2;
      yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }
    
    const dx = x - xx;
    const dy = y - yy;
    
    return Math.sqrt(dx * dx + dy * dy);
  };
  
  const simplifyRecursive = (
    points: [number, number][],
    start: number,
    end: number,
    tolerance: number,
    result: [number, number][]
  ): void => {
    let maxDistance = 0;
    let maxIndex = 0;
    
    for (let i = start + 1; i < end; i++) {
      const distance = getPerpendicularDistance(
        points[i],
        points[start],
        points[end]
      );
      
      if (distance > maxDistance) {
        maxDistance = distance;
        maxIndex = i;
      }
    }
    
    if (maxDistance > tolerance) {
      simplifyRecursive(points, start, maxIndex, tolerance, result);
      result.push(points[maxIndex]);
      simplifyRecursive(points, maxIndex, end, tolerance, result);
    }
  };
  
  const result: [number, number][] = [geometry[0]];
  simplifyRecursive(geometry, 0, geometry.length - 1, tolerance, result);
  result.push(geometry[geometry.length - 1]);
  
  return result;
}
