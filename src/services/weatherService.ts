import axios from 'axios';

const OPENMETEO_BASE_URL = 'https://api.open-meteo.com/v1';

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  condition: string;
  icon: string;
}

export const fetchWeather = async (lat: number, lon: number): Promise<WeatherData> => {
  try {
    const response = await axios.get(`${OPENMETEO_BASE_URL}/forecast`, {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation',
        timezone: 'Asia/Kolkata',
      },
    });

    const current = response.data.current;
    
    return {
      temperature: Math.round(current.temperature_2m),
      humidity: current.relative_humidity_2m,
      windSpeed: Math.round(current.wind_speed_10m),
      precipitation: current.precipitation,
      condition: current.precipitation > 0 ? 'Rainy' : 'Clear',
      icon: current.precipitation > 0 ? '10d' : '01d',
    };
  } catch (error) {
    console.error('Weather API error:', error);
    // Return mock data as fallback
    return {
      temperature: 28,
      humidity: 65,
      windSpeed: 12,
      precipitation: 0,
      condition: 'Partly Cloudy',
      icon: '02d',
    };
  }
};

export const fetchWeatherForecast = async (lat: number, lon: number, days: number = 7) => {
  try {
    const response = await axios.get(`${OPENMETEO_BASE_URL}/forecast`, {
      params: {
        latitude: lat,
        longitude: lon,
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum',
        timezone: 'Asia/Kolkata',
        forecast_days: days,
      },
    });

    return response.data.daily;
  } catch (error) {
    console.error('Weather forecast error:', error);
    // Return mock forecast data
    return {
      time: Array.from({ length: days }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() + i);
        return date.toISOString().split('T')[0];
      }),
      temperature_2m_max: [32, 33, 31, 30, 29, 31, 32],
      temperature_2m_min: [24, 25, 23, 22, 23, 24, 25],
      precipitation_sum: [0, 2, 5, 0, 0, 1, 0],
    };
  }
};