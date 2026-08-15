import { WeatherConditionInfo, DailyForecastItem, CurrentWeather, AirQualityData } from '../types';

/**
 * Maps WMO weather codes to human-readable labels, descriptions, and icon themes.
 * Reference: Open-Meteo & WMO standard code table.
 */
export function getWeatherCondition(code: number, isDay: boolean = true): WeatherConditionInfo {
  switch (code) {
    case 0:
      return {
        label: 'Clear Sky',
        description: isDay ? 'Sunny and clear skies' : 'Clear starry skies',
        iconName: isDay ? 'Sun' : 'Moon',
        theme: isDay ? 'clear-day' : 'clear-night',
      };
    case 1:
      return {
        label: 'Mainly Clear',
        description: isDay ? 'Mostly sunny with scattered skies' : 'Mainly clear night',
        iconName: isDay ? 'SunMedium' : 'MoonStar',
        theme: isDay ? 'clear-day' : 'clear-night',
      };
    case 2:
      return {
        label: 'Partly Cloudy',
        description: 'Scattered clouds with intermittent sunshine',
        iconName: isDay ? 'CloudSun' : 'CloudMoon',
        theme: 'cloudy',
      };
    case 3:
      return {
        label: 'Overcast',
        description: 'Persistent cloud cover and dim lighting',
        iconName: 'Cloud',
        theme: 'cloudy',
      };
    case 45:
      return {
        label: 'Fog',
        description: 'Thick fog reducing local visibility',
        iconName: 'CloudFog',
        theme: 'fog',
      };
    case 48:
      return {
        label: 'Depositing Rime Fog',
        description: 'Freezing rime fog with icy conditions',
        iconName: 'CloudFog',
        theme: 'fog',
      };
    case 51:
      return {
        label: 'Light Drizzle',
        description: 'Gentle mist and fine drizzle droplets',
        iconName: 'CloudDrizzle',
        theme: 'rain',
      };
    case 53:
      return {
        label: 'Moderate Drizzle',
        description: 'Consistent light drizzle',
        iconName: 'CloudDrizzle',
        theme: 'rain',
      };
    case 55:
      return {
        label: 'Dense Drizzle',
        description: 'Heavy drizzle with reduced visibility',
        iconName: 'CloudRain',
        theme: 'rain',
      };
    case 56:
    case 57:
      return {
        label: 'Freezing Drizzle',
        description: 'Cold freezing drizzle creating slick ground',
        iconName: 'CloudSnow',
        theme: 'snow',
      };
    case 61:
      return {
        label: 'Slight Rain',
        description: 'Light scattered rainfall',
        iconName: 'CloudRain',
        theme: 'rain',
      };
    case 63:
      return {
        label: 'Moderate Rain',
        description: 'Steady rainfall throughout the area',
        iconName: 'CloudRain',
        theme: 'rain',
      };
    case 65:
      return {
        label: 'Heavy Rain',
        description: 'Intense rain with pooling water',
        iconName: 'CloudRainWind',
        theme: 'rain',
      };
    case 66:
    case 67:
      return {
        label: 'Freezing Rain',
        description: 'Freezing rain creating icy road glaze',
        iconName: 'CloudHail',
        theme: 'snow',
      };
    case 71:
      return {
        label: 'Slight Snow Fall',
        description: 'Gentle fluttering snowflakes',
        iconName: 'Snowflake',
        theme: 'snow',
      };
    case 73:
      return {
        label: 'Moderate Snow Fall',
        description: 'Accumulating steady snowfall',
        iconName: 'CloudSnow',
        theme: 'snow',
      };
    case 75:
      return {
        label: 'Heavy Snow Fall',
        description: 'Heavy blizzard-like snow accumulation',
        iconName: 'Snowflake',
        theme: 'snow',
      };
    case 77:
      return {
        label: 'Snow Grains',
        description: 'Crisp tiny frozen snow grains',
        iconName: 'Snowflake',
        theme: 'snow',
      };
    case 80:
      return {
        label: 'Slight Showers',
        description: 'Passing brief rain showers',
        iconName: 'CloudSunRain',
        theme: 'rain',
      };
    case 81:
      return {
        label: 'Moderate Showers',
        description: 'Periodic gusty rain showers',
        iconName: 'CloudRain',
        theme: 'rain',
      };
    case 82:
      return {
        label: 'Violent Showers',
        description: 'Torrential downpours and heavy showers',
        iconName: 'CloudRainWind',
        theme: 'rain',
      };
    case 85:
      return {
        label: 'Slight Snow Showers',
        description: 'Occasional light snow squalls',
        iconName: 'CloudSnow',
        theme: 'snow',
      };
    case 86:
      return {
        label: 'Heavy Snow Showers',
        description: 'Intense gusty snow showers',
        iconName: 'CloudSnow',
        theme: 'snow',
      };
    case 95:
      return {
        label: 'Thunderstorm',
        description: 'Active lightning strikes and rumbling thunder',
        iconName: 'CloudLightning',
        theme: 'thunderstorm',
      };
    case 96:
    case 99:
      return {
        label: 'Thunderstorm with Hail',
        description: 'Severe electrical storm with ice hail',
        iconName: 'CloudHail',
        theme: 'thunderstorm',
      };
    default:
      return {
        label: 'Variable Clouds',
        description: 'Mixed atmospheric conditions',
        iconName: isDay ? 'CloudSun' : 'CloudMoon',
        theme: 'cloudy',
      };
  }
}

/** Convert Celsius to Fahrenheit */
export function toFahrenheit(celsius: number): number {
  return Math.round((celsius * 9) / 5 + 32);
}

/** Format temperature with unit */
export function formatTemp(tempC: number, unit: 'celsius' | 'fahrenheit'): string {
  if (tempC === undefined || isNaN(tempC)) return '--°';
  const val = unit === 'fahrenheit' ? toFahrenheit(tempC) : Math.round(tempC);
  return `${val}°`;
}

/** Convert km/h to mph */
export function toMph(kmh: number): number {
  return Math.round(kmh * 0.621371);
}

/** Format wind speed with unit */
export function formatWindSpeed(kmh: number, unit: 'celsius' | 'fahrenheit' | 'kmh' | 'mph'): string {
  if (kmh === undefined || isNaN(kmh)) return '--';
  const isImperial = unit === 'fahrenheit' || unit === 'mph';
  const val = isImperial ? toMph(kmh) : Math.round(kmh);
  const suffix = isImperial ? 'mph' : 'km/h';
  return `${val} ${suffix}`;
}

/** Convert degrees to cardinal compass string */
export function getWindDirection(deg: number): string {
  const directions = [
    'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
  ];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
}

/** UV Index interpretation */
export function getUvRisk(uv: number): { level: string; color: string; advice: string } {
  if (uv < 3) return { level: 'Low', color: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/60', advice: 'No protection needed. Safe for outdoor activities.' };
  if (uv < 6) return { level: 'Moderate', color: 'text-yellow-400 bg-yellow-950/60 border-yellow-800/60', advice: 'Wear sunglasses, apply SPF 30+ sunscreen, seek shade at midday.' };
  if (uv < 8) return { level: 'High', color: 'text-orange-400 bg-orange-950/60 border-orange-800/60', advice: 'Protection essential. Hat, sunscreen, sunglasses, limit midday sun.' };
  if (uv < 11) return { level: 'Very High', color: 'text-rose-400 bg-rose-950/60 border-rose-800/60', advice: 'Extra protection required. Avoid direct sun between 10am-4pm.' };
  return { level: 'Extreme', color: 'text-purple-400 bg-purple-950/60 border-purple-800/60', advice: 'Take all precautions. Unprotected skin can burn in minutes.' };
}

/** Air Quality interpretation */
export function getAqiStatus(usAqi: number): { label: string; color: string; bg: string; dot: string; advice: string } {
  if (usAqi <= 50) {
    return {
      label: 'Good',
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/30',
      dot: 'bg-emerald-400',
      advice: 'Air quality is satisfactory and poses little or no risk.',
    };
  }
  if (usAqi <= 100) {
    return {
      label: 'Moderate',
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/30',
      dot: 'bg-amber-400',
      advice: 'Air quality is acceptable; unusually sensitive individuals should take care.',
    };
  }
  if (usAqi <= 150) {
    return {
      label: 'Unhealthy for Sensitive',
      color: 'text-orange-400',
      bg: 'bg-orange-500/10 border-orange-500/30',
      dot: 'bg-orange-400',
      advice: 'Members of sensitive groups may experience health effects.',
    };
  }
  if (usAqi <= 200) {
    return {
      label: 'Unhealthy',
      color: 'text-rose-400',
      bg: 'bg-rose-500/10 border-rose-500/30',
      dot: 'bg-rose-400',
      advice: 'Everyone may begin to experience health effects; limit prolonged outdoor exertion.',
    };
  }
  if (usAqi <= 300) {
    return {
      label: 'Very Unhealthy',
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/30',
      dot: 'bg-purple-400',
      advice: 'Health alert: risk of health effects is increased for everyone.',
    };
  }
  return {
    label: 'Hazardous',
    color: 'text-red-500',
    bg: 'bg-red-500/15 border-red-500/40',
    dot: 'bg-red-500',
    advice: 'Emergency warning: entire population is likely to be affected.',
  };
}

/** Format local time for timezone */
export function formatLocalTime(timezone: string, dateObj?: Date): string {
  try {
    const d = dateObj || new Date();
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(d);
  } catch {
    return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
}

/** Format weekday (e.g. "Monday", "Today") */
export function formatDayName(dateStr: string, index: number, timezone?: string): { short: string; full: string; isToday: boolean } {
  if (index === 0) {
    return { short: 'Today', full: 'Today', isToday: true };
  }
  try {
    const date = new Date(dateStr + 'T12:00:00');
    const short = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: timezone }).format(date);
    const full = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: timezone }).format(date);
    return { short, full, isToday: false };
  } catch {
    return { short: `Day ${index + 1}`, full: dateStr, isToday: false };
  }
}

/** Calculate sunrise/sunset progress percentage */
export function calculateSunPosition(sunriseStr?: string, sunsetStr?: string, timezone?: string): { progress: number; isNight: boolean; formattedSunrise: string; formattedSunset: string } {
  if (!sunriseStr || !sunsetStr) {
    return { progress: 50, isNight: false, formattedSunrise: '6:00 AM', formattedSunset: '7:30 PM' };
  }
  try {
    const now = new Date();
    const sunrise = new Date(sunriseStr);
    const sunset = new Date(sunsetStr);

    const fSunrise = new Intl.DateTimeFormat('en-US', { timeZone: timezone, hour: 'numeric', minute: '2-digit', hour12: true }).format(sunrise);
    const fSunset = new Intl.DateTimeFormat('en-US', { timeZone: timezone, hour: 'numeric', minute: '2-digit', hour12: true }).format(sunset);

    const nowMs = now.getTime();
    const riseMs = sunrise.getTime();
    const setMs = sunset.getTime();

    if (nowMs < riseMs || nowMs > setMs) {
      return { progress: 0, isNight: true, formattedSunrise: fSunrise, formattedSunset: fSunset };
    }

    const progress = Math.min(100, Math.max(0, Math.round(((nowMs - riseMs) / (setMs - riseMs)) * 100)));
    return { progress, isNight: false, formattedSunrise: fSunrise, formattedSunset: fSunset };
  } catch {
    return { progress: 50, isNight: false, formattedSunrise: '6:00 AM', formattedSunset: '7:30 PM' };
  }
}

/** Smart weather advice generator */
export function generateWeatherInsights(current: CurrentWeather, today: DailyForecastItem, aqi?: AirQualityData) {
  const insights: Array<{ title: string; text: string; icon: string; badge: string; badgeColor: string }> = [];

  // Outfit recommendation
  if (current.temperature < 5) {
    insights.push({
      title: 'Heavy Winter Layers',
      text: 'Freezing temperatures. Wear a heavy insulated coat, thermal layers, gloves, and a warm beanie.',
      icon: 'Shirt',
      badge: 'Cold Alert',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    });
  } else if (current.temperature < 15) {
    insights.push({
      title: 'Light Jacket or Sweater',
      text: 'Brisk conditions. A windbreaker, fleece, or layered cardigan is recommended.',
      icon: 'Shirt',
      badge: 'Cool Temp',
      badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    });
  } else if (current.temperature < 25) {
    insights.push({
      title: 'Comfortable Daily Wear',
      text: 'Pleasant temperatures. Breathable cotton, t-shirts, light pants or casual shorts are ideal.',
      icon: 'Shirt',
      badge: 'Comfortable',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    });
  } else {
    insights.push({
      title: 'Light & Breathable',
      text: 'High heat. Wear loose, light-colored fabrics, stay hydrated, and carry a water bottle.',
      icon: 'Shirt',
      badge: 'Warm Heat',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    });
  }

  // Rain / Umbrella check
  if (today.precipitationProbabilityMax > 50 || current.precipitation > 0) {
    insights.push({
      title: 'Carry an Umbrella',
      text: `Rain probability peaks at ${today.precipitationProbabilityMax}%. Keep waterproof footwear and an umbrella ready.`,
      icon: 'Umbrella',
      badge: `${today.precipitationProbabilityMax}% Rain Risk`,
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    });
  } else {
    insights.push({
      title: 'No Rain Expected',
      text: 'Dry conditions forecast with minimal chance of precipitation throughout the day.',
      icon: 'Smile',
      badge: 'Dry Day',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    });
  }

  // Wind check
  if (current.windSpeed > 35 || current.windGusts > 50) {
    insights.push({
      title: 'Gusty Winds Alert',
      text: `Wind speeds reaching ${Math.round(current.windSpeed)} km/h with gusts up to ${Math.round(current.windGusts)} km/h. Secure loose outdoor items.`,
      icon: 'Wind',
      badge: 'High Winds',
      badgeColor: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
    });
  }

  // Outdoor activity score
  let activityScore = 100;
  if (current.temperature < 0 || current.temperature > 35) activityScore -= 30;
  if (today.precipitationProbabilityMax > 50) activityScore -= 30;
  if (current.windSpeed > 30) activityScore -= 20;
  if (aqi && aqi.usAqi > 100) activityScore -= 20;
  activityScore = Math.max(10, Math.min(100, activityScore));

  let activityText = 'Excellent conditions for running, cycling, hiking, and open-air dining.';
  let activityLabel = 'Ideal';
  if (activityScore < 40) {
    activityText = 'Suboptimal outdoor conditions. Consider indoor workouts or sheltered recreational spots.';
    activityLabel = 'Fair / Indoors';
  } else if (activityScore < 70) {
    activityText = 'Moderate outdoor conditions. Check for passing showers and wind before extended activities.';
    activityLabel = 'Moderate';
  }

  insights.push({
    title: `Outdoor Activity: ${activityScore}/100`,
    text: activityText,
    icon: 'Activity',
    badge: activityLabel,
    badgeColor: activityScore >= 70 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : activityScore >= 40 ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  });

  return insights;
}
