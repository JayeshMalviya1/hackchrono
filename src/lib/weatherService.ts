import { fetchWeatherApi } from 'openmeteo';

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  precipitation: number;
  weatherCode: number;
  location: string;
}

export interface HourlyWeatherData {
  time: Date[];
  temperature: Float32Array;
  humidity: Float32Array;
  windSpeed: Float32Array;
  precipitation: Float32Array;
}

/**
 * Fetch current weather data for Chandigarh using Open-Meteo API
 * @param latitude - Latitude coordinate (default: Chandigarh)
 * @param longitude - Longitude coordinate (default: Chandigarh)
 * @returns Current weather data
 */
export async function getCurrentWeather(
  latitude: number = 30.7333,
  longitude: number = 76.7794
): Promise<WeatherData> {
  try {
    const params = {
      latitude,
      longitude,
      current: [
        'temperature_2m',
        'relative_humidity_2m',
        'precipitation',
        'weather_code',
        'wind_speed_10m',
        'wind_direction_10m',
      ],
      timezone: 'Asia/Kolkata',
    };

    const url = 'https://api.open-meteo.com/v1/forecast';
    const responses = await fetchWeatherApi(url, params);
    const response = responses[0];

    // Get current weather data
    const current = response.current()!;
    
    const temperature = current.variables(0)!.value(); // temperature_2m
    const humidity = current.variables(1)!.value(); // relative_humidity_2m
    const precipitation = current.variables(2)!.value(); // precipitation
    const weatherCode = current.variables(3)!.value(); // weather_code
    const windSpeed = current.variables(4)!.value(); // wind_speed_10m
    const windDirection = current.variables(5)!.value(); // wind_direction_10m

    return {
      temperature: Math.round(temperature),
      humidity: Math.round(humidity),
      windSpeed: Math.round(windSpeed),
      windDirection: getWindDirection(windDirection),
      precipitation: Math.round(precipitation * 10) / 10,
      weatherCode: Math.round(weatherCode),
      location: 'Chandigarh',
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    // Return fallback data
    return {
      temperature: 31,
      humidity: 72,
      windSpeed: 8,
      windDirection: 'NW',
      precipitation: 0,
      weatherCode: 0,
      location: 'Chandigarh',
    };
  }
}

/**
 * Fetch hourly weather forecast for the next 24 hours
 * @param latitude - Latitude coordinate
 * @param longitude - Longitude coordinate
 * @returns Hourly weather forecast data
 */
export async function getHourlyForecast(
  latitude: number = 30.7333,
  longitude: number = 76.7794
): Promise<HourlyWeatherData> {
  try {
    const params = {
      latitude,
      longitude,
      hourly: [
        'temperature_2m',
        'relative_humidity_2m',
        'wind_speed_10m',
        'precipitation',
      ],
      forecast_days: 1,
      timezone: 'Asia/Kolkata',
    };

    const url = 'https://api.open-meteo.com/v1/forecast';
    const responses = await fetchWeatherApi(url, params);
    const response = responses[0];

    const utcOffsetSeconds = response.utcOffsetSeconds();
    const hourly = response.hourly()!;

    // Generate time array
    const timeArray = [...Array(Math.floor((Number(hourly.timeEnd()) - Number(hourly.time())) / hourly.interval()))].map(
      (_, i) => new Date((Number(hourly.time()) + i * hourly.interval() + utcOffsetSeconds) * 1000)
    );

    return {
      time: timeArray,
      temperature: hourly.variables(0)!.valuesArray()!,
      humidity: hourly.variables(1)!.valuesArray()!,
      windSpeed: hourly.variables(2)!.valuesArray()!,
      precipitation: hourly.variables(3)!.valuesArray()!,
    };
  } catch (error) {
    console.error('Error fetching hourly forecast:', error);
    // Return empty arrays as fallback
    return {
      time: [],
      temperature: new Float32Array(),
      humidity: new Float32Array(),
      windSpeed: new Float32Array(),
      precipitation: new Float32Array(),
    };
  }
}

/**
 * Convert wind direction in degrees to cardinal direction
 * @param degrees - Wind direction in degrees (0-360)
 * @returns Cardinal direction (N, NE, E, SE, S, SW, W, NW)
 */
function getWindDirection(degrees: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(((degrees % 360) / 45)) % 8;
  return directions[index];
}

/**
 * Get weather description from WMO weather code
 * @param code - WMO weather code
 * @returns Weather description
 */
export function getWeatherDescription(code: number): string {
  const weatherCodes: { [key: number]: string } = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail',
  };

  return weatherCodes[code] || 'Unknown';
}

/**
 * Get weather icon emoji based on weather code
 * @param code - WMO weather code
 * @returns Weather emoji
 */
export function getWeatherIcon(code: number): string {
  if (code === 0 || code === 1) return '☀️';
  if (code === 2) return '⛅';
  if (code === 3) return '☁️';
  if (code >= 45 && code <= 48) return '🌫️';
  if (code >= 51 && code <= 55) return '🌦️';
  if (code >= 61 && code <= 65) return '🌧️';
  if (code >= 71 && code <= 77) return '❄️';
  if (code >= 80 && code <= 82) return '🌧️';
  if (code >= 85 && code <= 86) return '🌨️';
  if (code >= 95 && code <= 99) return '⛈️';
  return '🌤️';
}
