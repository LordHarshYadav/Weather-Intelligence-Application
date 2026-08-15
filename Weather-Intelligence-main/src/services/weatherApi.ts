import { LocationData, FullWeatherData, CurrentWeather, HourlyForecastItem, DailyForecastItem, AirQualityData } from '../types';

export const PRESET_LOCATIONS: LocationData[] = [
  {
    id: 1273294,
    name: 'Delhi',
    country: 'India',
    country_code: 'IN',
    admin1: 'Delhi',
    latitude: 28.6139,
    longitude: 77.2090,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 1275339,
    name: 'Mumbai',
    country: 'India',
    country_code: 'IN',
    admin1: 'Maharashtra',
    latitude: 19.0760,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 1850147,
    name: 'Tokyo',
    country: 'Japan',
    country_code: 'JP',
    admin1: 'Tokyo Prefecture',
    latitude: 35.6895,
    longitude: 139.6917,
    timezone: 'Asia/Tokyo',
  },
  {
    id: 5128581,
    name: 'New York',
    country: 'United States',
    country_code: 'US',
    admin1: 'New York',
    latitude: 40.7128,
    longitude: -74.006,
    timezone: 'America/New_York',
  },
  {
    id: 2643743,
    name: 'London',
    country: 'United Kingdom',
    country_code: 'GB',
    admin1: 'England',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
  },
  {
    id: 2988507,
    name: 'Paris',
    country: 'France',
    country_code: 'FR',
    admin1: 'Île-de-France',
    latitude: 48.8566,
    longitude: 2.3522,
    timezone: 'Europe/Paris',
  },
  {
    id: 5391959,
    name: 'San Francisco',
    country: 'United States',
    country_code: 'US',
    admin1: 'California',
    latitude: 37.7749,
    longitude: -122.4194,
    timezone: 'America/Los_Angeles',
  },
  {
    id: 2147714,
    name: 'Sydney',
    country: 'Australia',
    country_code: 'AU',
    admin1: 'New South Wales',
    latitude: -33.8688,
    longitude: 151.2093,
    timezone: 'Australia/Sydney',
  },
  {
    id: 1880252,
    name: 'Singapore',
    country: 'Singapore',
    country_code: 'SG',
    latitude: 1.3521,
    longitude: 103.8198,
    timezone: 'Asia/Singapore',
  },
  {
    id: 292223,
    name: 'Dubai',
    country: 'United Arab Emirates',
    country_code: 'AE',
    latitude: 25.2048,
    longitude: 55.2708,
    timezone: 'Asia/Dubai',
  },
  {
    id: 3451190,
    name: 'Rio de Janeiro',
    country: 'Brazil',
    country_code: 'BR',
    admin1: 'Rio de Janeiro',
    latitude: -22.9068,
    longitude: -43.1729,
    timezone: 'America/Sao_Paulo',
  },
  {
    id: 1835848,
    name: 'Seoul',
    country: 'South Korea',
    country_code: 'KR',
    latitude: 37.5665,
    longitude: 126.978,
    timezone: 'Asia/Seoul',
  },
];

/**
 * Search locations using Open-Meteo Geocoding API
 */
export async function searchLocations(query: string): Promise<LocationData[]> {
  if (!query || query.trim().length < 2) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query.trim()
  )}&count=10&language=en&format=json`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Geocoding error: ${response.status}`);
    const data = await response.json();

    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    return data.results.map((item: any) => ({
      id: item.id,
      name: item.name,
      country: item.country || '',
      country_code: item.country_code || '',
      admin1: item.admin1 || item.admin2 || undefined,
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone || 'auto',
      elevation: item.elevation,
    }));
  } catch (err) {
    console.error('Error searching locations:', err);
    return [];
  }
}

/**
 * Fetch real-time weather and 7-day forecast from Open-Meteo
 */
export async function fetchFullWeatherData(location: LocationData): Promise<FullWeatherData> {
  const weatherParams = new URLSearchParams({
    latitude: location.latitude.toString(),
    longitude: location.longitude.toString(),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'showers',
      'snowfall',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
      'uv_index',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'dew_point_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'pressure_msl',
      'cloud_cover',
      'visibility',
      'wind_speed_10m',
      'wind_direction_10m',
      'uv_index',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_hours',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_gusts_10m_max',
      'wind_direction_10m_dominant',
    ].join(','),
    timezone: location.timezone && location.timezone !== 'auto' ? location.timezone : 'auto',
    forecast_days: '7',
  });

  const weatherUrl = `https://api.open-meteo.com/v1/forecast?${weatherParams.toString()}`;

  // Air Quality URL
  const aqiParams = new URLSearchParams({
    latitude: location.latitude.toString(),
    longitude: location.longitude.toString(),
    current: 'european_aqi,us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone',
  });
  const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?${aqiParams.toString()}`;

  const [weatherRes, aqiRes] = await Promise.allSettled([
    fetch(weatherUrl).then((r) => {
      if (!r.ok) throw new Error(`Weather API returned ${r.status}`);
      return r.json();
    }),
    fetch(aqiUrl).then((r) => (r.ok ? r.json() : null)),
  ]);

  if (weatherRes.status === 'rejected') {
    throw new Error(weatherRes.reason?.message || 'Failed to fetch weather data');
  }

  const wData = weatherRes.value;
  const aqiDataRaw = aqiRes.status === 'fulfilled' ? aqiRes.value : null;

  // Process current
  const current: CurrentWeather = {
    time: wData.current?.time || new Date().toISOString(),
    temperature: wData.current?.temperature_2m ?? 20,
    relativeHumidity: wData.current?.relative_humidity_2m ?? 50,
    apparentTemperature: wData.current?.apparent_temperature ?? wData.current?.temperature_2m ?? 20,
    isDay: Boolean(wData.current?.is_day ?? 1),
    precipitation: wData.current?.precipitation ?? 0,
    rain: wData.current?.rain ?? 0,
    showers: wData.current?.showers ?? 0,
    snowfall: wData.current?.snowfall ?? 0,
    weatherCode: wData.current?.weather_code ?? 0,
    cloudCover: wData.current?.cloud_cover ?? 0,
    pressureMsl: wData.current?.pressure_msl ?? 1013.25,
    surfacePressure: wData.current?.surface_pressure ?? 1013.25,
    windSpeed: wData.current?.wind_speed_10m ?? 0,
    windDirection: wData.current?.wind_direction_10m ?? 0,
    windGusts: wData.current?.wind_gusts_10m ?? 0,
    uvIndex: wData.current?.uv_index ?? 0,
  };

  // Process hourly (extract 48 hours starting around current time)
  const hourly: HourlyForecastItem[] = [];
  if (wData.hourly && Array.isArray(wData.hourly.time)) {
    const times: string[] = wData.hourly.time;
    // Find index closest to current
    const nowIso = current.time.slice(0, 13); // "2026-08-14T06"
    let startIndex = times.findIndex((t) => t.startsWith(nowIso));
    if (startIndex === -1) startIndex = 0;

    const count = Math.min(48, times.length - startIndex);
    for (let i = startIndex; i < startIndex + count; i++) {
      hourly.push({
        time: times[i],
        timestamp: new Date(times[i]).getTime(),
        temperature: wData.hourly.temperature_2m?.[i] ?? 0,
        apparentTemperature: wData.hourly.apparent_temperature?.[i] ?? 0,
        relativeHumidity: wData.hourly.relative_humidity_2m?.[i] ?? 0,
        dewPoint: wData.hourly.dew_point_2m?.[i] ?? 0,
        precipitationProbability: wData.hourly.precipitation_probability?.[i] ?? 0,
        precipitation: wData.hourly.precipitation?.[i] ?? 0,
        weatherCode: wData.hourly.weather_code?.[i] ?? 0,
        pressureMsl: wData.hourly.pressure_msl?.[i] ?? 1013,
        cloudCover: wData.hourly.cloud_cover?.[i] ?? 0,
        visibility: (wData.hourly.visibility?.[i] ?? 10000) / 1000, // in km
        windSpeed: wData.hourly.wind_speed_10m?.[i] ?? 0,
        windDirection: wData.hourly.wind_direction_10m?.[i] ?? 0,
        uvIndex: wData.hourly.uv_index?.[i] ?? 0,
        isDay: Boolean(wData.hourly.is_day?.[i] ?? 1),
      });
    }
  }

  // Process daily (7 days)
  const daily: DailyForecastItem[] = [];
  if (wData.daily && Array.isArray(wData.daily.time)) {
    for (let i = 0; i < wData.daily.time.length; i++) {
      daily.push({
        date: wData.daily.time[i],
        weatherCode: wData.daily.weather_code?.[i] ?? 0,
        temperatureMax: wData.daily.temperature_2m_max?.[i] ?? 0,
        temperatureMin: wData.daily.temperature_2m_min?.[i] ?? 0,
        apparentTemperatureMax: wData.daily.apparent_temperature_max?.[i] ?? 0,
        apparentTemperatureMin: wData.daily.apparent_temperature_min?.[i] ?? 0,
        sunrise: wData.daily.sunrise?.[i] || '',
        sunset: wData.daily.sunset?.[i] || '',
        uvIndexMax: wData.daily.uv_index_max?.[i] ?? 0,
        precipitationSum: wData.daily.precipitation_sum?.[i] ?? 0,
        precipitationHours: wData.daily.precipitation_hours?.[i] ?? 0,
        precipitationProbabilityMax: wData.daily.precipitation_probability_max?.[i] ?? 0,
        windSpeedMax: wData.daily.wind_speed_10m_max?.[i] ?? 0,
        windGustsMax: wData.daily.wind_gusts_10m_max?.[i] ?? 0,
        windDirectionDominant: wData.daily.wind_direction_10m_dominant?.[i] ?? 0,
      });
    }
  }

  // Process Air Quality
  let airQuality: AirQualityData | undefined = undefined;
  if (aqiDataRaw?.current) {
    const curAqi = aqiDataRaw.current;
    airQuality = {
      usAqi: curAqi.us_aqi ?? 35,
      europeanAqi: curAqi.european_aqi ?? 20,
      pm25: curAqi.pm2_5 ?? 8.5,
      pm10: curAqi.pm10 ?? 14.2,
      carbonMonoxide: curAqi.carbon_monoxide ?? 250,
      nitrogenDioxide: curAqi.nitrogen_dioxide ?? 15,
      sulphurDioxide: curAqi.sulphur_dioxide ?? 3.5,
      ozone: curAqi.ozone ?? 45,
    };
  }

  return {
    location: {
      ...location,
      timezone: wData.timezone || location.timezone,
    },
    current,
    hourly,
    daily,
    airQuality,
    timezone: wData.timezone || 'auto',
    timezoneAbbreviation: wData.timezone_abbreviation,
    elevation: wData.elevation,
    fetchedAt: Date.now(),
  };
}

/**
 * Reverse geocode coordinates to location
 */
export async function reverseGeocode(latitude: number, longitude: number): Promise<LocationData> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'en',
      },
    });

    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const name = addr.city || addr.town || addr.municipality || addr.village || addr.county || addr.state || 'Custom Location';
      const country = addr.country || '';
      const country_code = (addr.country_code || '').toUpperCase();
      const admin1 = addr.state || addr.region;

      return {
        id: Math.round(latitude * 1000 + longitude),
        name,
        country,
        country_code,
        admin1,
        latitude,
        longitude,
        timezone: 'auto',
      };
    }
  } catch (e) {
    console.warn('Reverse geocode failed, using generic coordinate location:', e);
  }

  return {
    id: Math.round(latitude * 1000 + longitude),
    name: `Location (${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°)`,
    country: '',
    country_code: '',
    latitude,
    longitude,
    timezone: 'auto',
  };
}
