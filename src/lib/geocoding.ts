/**
 * Geocoding service using OpenStreetMap Nominatim
 * Converts addresses to coordinates and vice versa
 */

export interface GeocodingResult {
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    road?: string;
    suburb?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
  };
}

/**
 * Search for locations using OpenStreetMap Nominatim
 * @param query The address or place name to search for
 * @param options Optional parameters like viewbox to prioritize results in an area
 */
export async function searchLocation(
  query: string,
  options?: {
    viewbox?: [number, number, number, number]; // minLon, minLat, maxLon, maxLat
    limit?: number;
  }
): Promise<GeocodingResult[]> {
  try {
    // Construct the URL with parameters
    const params = new URLSearchParams({
      q: query,
      format: 'json',
      addressdetails: '1',
      limit: String(options?.limit || 5),
    });

    // Add viewbox if provided to prioritize results in a specific area
    if (options?.viewbox) {
      const [minLon, minLat, maxLon, maxLat] = options.viewbox;
      params.append('viewbox', `${minLon},${minLat},${maxLon},${maxLat}`);
      params.append('bounded', '1');
    }

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?${params.toString()}`,
      {
        headers: {
          'User-Agent': 'Raksha360/1.0', // Required by Nominatim usage policy
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch location data');
    }

    return await response.json();
  } catch (error) {
    console.error('Error searching location:', error);
    return [];
  }
}

/**
 * Reverse geocode coordinates to get address information
 * @param lat Latitude
 * @param lon Longitude
 */
export async function reverseGeocode(
  lat: number,
  lon: number
): Promise<GeocodingResult | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'Raksha360/1.0',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch reverse geocoding data');
    }

    return await response.json();
  } catch (error) {
    console.error('Error in reverse geocoding:', error);
    return null;
  }
}

/**
 * Get a formatted address string from a geocoding result
 */
export function formatAddress(result: GeocodingResult): string {
  if (!result.address) return result.display_name;
  
  const { road, suburb, city, state, postcode, country } = result.address;
  const parts = [];
  
  if (road) parts.push(road);
  if (suburb) parts.push(suburb);
  if (city) parts.push(city);
  if (state) parts.push(state);
  if (postcode) parts.push(postcode);
  if (country) parts.push(country);
  
  return parts.join(', ');
}
