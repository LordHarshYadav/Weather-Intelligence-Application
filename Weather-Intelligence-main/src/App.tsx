import React, { useState, useEffect, useCallback } from 'react';
import { LocationData, FullWeatherData, TemperatureUnit } from './types';
import {
  PRESET_LOCATIONS,
  fetchFullWeatherData,
  reverseGeocode,
} from './services/weatherApi';
import { Navbar } from './components/Navbar';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { SevenDayForecast } from './components/SevenDayForecast';
import { HourlyForecastChart } from './components/HourlyForecastChart';
import { WeatherMap } from './components/WeatherMap';
import { WeatherMetricsGrid } from './components/WeatherMetricsGrid';
import { WeatherInsights } from './components/WeatherInsights';
import { SavedLocationsModal } from './components/SavedLocationsModal';
import { getWeatherCondition } from './utils/weatherUtils';
import {
  Loader2,
  AlertCircle,
  RefreshCw,
  MapPin,
  Layers,
  Sparkles,
  CloudRain,
} from 'lucide-react';

const STORAGE_KEY_UNIT = 'aerocast_temp_unit';
const STORAGE_KEY_FAVORITES = 'aerocast_favorites';
const STORAGE_KEY_LAST_LOC = 'aerocast_last_location';

export default function App() {
  // Unit State (°C by default, or stored)
  const [unit, setUnit] = useState<TemperatureUnit>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UNIT);
      return saved === 'fahrenheit' ? 'fahrenheit' : 'celsius';
    } catch {
      return 'celsius';
    }
  });

  // Favorites list
  const [favorites, setFavorites] = useState<LocationData[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FAVORITES);
      return saved ? JSON.parse(saved) : [PRESET_LOCATIONS[0], PRESET_LOCATIONS[1], PRESET_LOCATIONS[2]];
    } catch {
      return [PRESET_LOCATIONS[0], PRESET_LOCATIONS[1], PRESET_LOCATIONS[2]];
    }
  });

  // Current selected location (default London or stored)
  const [location, setLocation] = useState<LocationData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LAST_LOC);
      return saved ? JSON.parse(saved) : PRESET_LOCATIONS[2]; // London default
    } catch {
      return PRESET_LOCATIONS[2];
    }
  });

  const [weatherData, setWeatherData] = useState<FullWeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'dashboard' | 'map'>('dashboard');
  const [isFavoritesOpen, setIsFavoritesOpen] = useState<boolean>(false);

  // Persist Unit
  const handleToggleUnit = (newUnit: TemperatureUnit) => {
    setUnit(newUnit);
    try {
      localStorage.setItem(STORAGE_KEY_UNIT, newUnit);
    } catch (e) {
      console.error(e);
    }
  };

  // Persist Favorites
  const handleToggleFavorite = () => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === location.id);
      let updated: LocationData[];
      if (exists) {
        updated = prev.filter((f) => f.id !== location.id);
      } else {
        updated = [...prev, location];
      }
      try {
        localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const handleRemoveFavorite = (id: number) => {
    setFavorites((prev) => {
      const updated = prev.filter((f) => f.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  // Load weather for location
  const loadWeather = useCallback(async (targetLoc: LocationData, isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const data = await fetchFullWeatherData(targetLoc);
      setWeatherData(data);
      setLocation(targetLoc);
      try {
        localStorage.setItem(STORAGE_KEY_LAST_LOC, JSON.stringify(targetLoc));
      } catch (e) {
        console.error(e);
      }
    } catch (err: any) {
      console.error('Failed to load weather:', err);
      setError(err.message || 'Unable to fetch weather data. Please verify your connection.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadWeather(location);
  }, []);

  // Select location from search / presets / favorites
  const handleSelectLocation = (selected: LocationData) => {
    setLocation(selected);
    loadWeather(selected);
  };

  // Click on map to fetch coordinate
  const handleSelectCoordinates = async (lat: number, lon: number) => {
    setIsRefreshing(true);
    try {
      const loc = await reverseGeocode(lat, lon);
      setLocation(loc);
      await loadWeather(loc);
    } catch (err) {
      console.error(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Locate Me using Geolocation API
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const loc = await reverseGeocode(latitude, longitude);
          setLocation(loc);
          await loadWeather(loc);
        } catch (e) {
          console.error('Geolocate error:', e);
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setIsLocating(false);
        alert('Could not access your location. Please check browser permissions.');
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  };

  const isCurrentFavorite = favorites.some((f) => f.id === location.id);

  // Dynamic atmospheric background color based on condition
  const getAppAtmosphereBg = () => {
    if (!weatherData) {
      return {
        background: 'radial-gradient(circle at 20% 30%, #1a1c4b 0%, #050614 100%)',
      };
    }
    const condition = getWeatherCondition(
      weatherData.current.weatherCode,
      weatherData.current.isDay
    );

    switch (condition.theme) {
      case 'clear-day':
        return {
          background: 'radial-gradient(circle at 30% 20%, #172554 0%, #0c1838 45%, #050614 100%)',
        };
      case 'clear-night':
        return {
          background: 'radial-gradient(circle at 20% 30%, #1e1b4b 0%, #0e112e 50%, #050614 100%)',
        };
      case 'rain':
        return {
          background: 'radial-gradient(circle at 40% 20%, #172554 0%, #0f172a 50%, #050614 100%)',
        };
      case 'snow':
        return {
          background: 'radial-gradient(circle at 30% 25%, #1e293b 0%, #0f172a 55%, #050614 100%)',
        };
      case 'thunderstorm':
        return {
          background: 'radial-gradient(circle at 25% 20%, #311042 0%, #140d2b 50%, #050614 100%)',
        };
      default:
        return {
          background: 'radial-gradient(circle at 20% 30%, #1a1c4b 0%, #050614 100%)',
        };
    }
  };

  return (
    <div
      style={getAppAtmosphereBg()}
      className="min-h-screen text-white flex flex-col font-sans transition-all duration-1000 relative overflow-x-hidden"
    >
      {/* Immersive ambient glow orbs */}
      <div className="pointer-events-none fixed top-[-100px] right-[-50px] w-[500px] h-[500px] bg-[#4FC3F7]/10 blur-[140px] rounded-full" />
      <div className="pointer-events-none fixed bottom-[-100px] left-[-50px] w-[500px] h-[500px] bg-blue-600/10 blur-[150px] rounded-full" />

      {/* Top Navbar */}
      <Navbar
        weatherData={weatherData}
        unit={unit}
        onToggleUnit={handleToggleUnit}
        onLocateMe={handleLocateMe}
        isLocating={isLocating}
        onRefresh={() => loadWeather(location, true)}
        isRefreshing={isRefreshing}
        onOpenFavorites={() => setIsFavoritesOpen(true)}
        favoriteCount={favorites.length}
        isFavorite={isCurrentFavorite}
        onToggleFavorite={handleToggleFavorite}
        activeView={activeView}
        onSelectView={setActiveView}
      />

      {/* Main App Container */}
      <main className="mx-auto flex-1 w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 space-y-6 relative z-10">
        {/* Search Bar section */}
        <SearchBar
          onSelectLocation={handleSelectLocation}
          currentLocationName={location.name}
        />

        {/* Error Alert */}
        {error && (
          <div className="glass-panel flex items-center justify-between p-4 text-rose-300 border-rose-500/30 bg-rose-500/10">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
              <span className="text-sm font-medium">{error}</span>
            </div>
            <button
              onClick={() => loadWeather(location)}
              className="flex items-center gap-1.5 rounded-xl bg-rose-500/20 px-3.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/30 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton / State */}
        {isLoading && !weatherData && (
          <div className="glass-panel flex min-h-[400px] flex-col items-center justify-center space-y-4 p-12">
            <div className="relative">
              <Loader2 className="h-10 w-10 animate-spin text-[#4FC3F7]" />
              <div className="absolute inset-0 h-10 w-10 animate-ping rounded-full bg-[#4FC3F7]/20" />
            </div>
            <div className="text-center">
              <div className="font-display text-lg font-bold text-white tracking-wide">
                Gathering Real-Time Atmospheric Feed...
              </div>
              <p className="mt-1 text-xs text-white/50">
                Fetching live telemetry, wind, radar &amp; 7-day forecast for {location.name}
              </p>
            </div>
          </div>
        )}

        {/* Main Content when Weather Data is Ready */}
        {weatherData && (
          <>
            {activeView === 'dashboard' ? (
              <div className="space-y-6">
                {/* 1. Hero Current Weather Card */}
                <CurrentWeatherCard weatherData={weatherData} unit={unit} />

                {/* 2. Side-by-side or stacked 7-Day Forecast & Hourly Chart */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* 7-Day Forecast (7 cols on large) */}
                  <div className="lg:col-span-7">
                    <SevenDayForecast
                      daily={weatherData.daily}
                      unit={unit}
                      timezone={weatherData.timezone}
                    />
                  </div>

                  {/* Hourly Forecast Curve (5 cols on large) */}
                  <div className="lg:col-span-5">
                    <HourlyForecastChart
                      hourly={weatherData.hourly}
                      unit={unit}
                      timezone={weatherData.timezone}
                    />
                  </div>
                </div>

                {/* 3. Interactive Weather Map embedded preview */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#4FC3F7]/10 text-[#4FC3F7] shadow-lg shadow-[#4FC3F7]/10">
                        <Layers className="h-4 w-4" />
                      </div>
                      <h2 className="font-display text-lg font-bold text-white tracking-tight">
                        Interactive Radar &amp; Atmospheric Map
                      </h2>
                    </div>
                    <button
                      onClick={() => setActiveView('map')}
                      className="text-xs font-semibold text-[#4FC3F7] hover:text-[#4FC3F7]/80 flex items-center gap-1 transition-colors"
                    >
                      Open Full Screen Map &rarr;
                    </button>
                  </div>

                  <WeatherMap
                    location={weatherData.location}
                    weatherData={weatherData}
                    unit={unit}
                    onSelectCoordinates={handleSelectCoordinates}
                  />
                </div>

                {/* 4. Detailed Environmental Telemetry Grid (Wind, Humidity, AQI, Pressure, UV, Visibility) */}
                <WeatherMetricsGrid weatherData={weatherData} unit={unit} />

                {/* 5. Daily Weather Insights & Advisory */}
                <WeatherInsights weatherData={weatherData} />
              </div>
            ) : (
              /* Full Map View */
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white tracking-tight">
                      Live Weather Radar &amp; Atmospheric Map
                    </h2>
                    <p className="text-xs text-white/50">
                      Explore live temperatures, precipitation radar simulations, and wind vectors worldwide.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveView('dashboard')}
                    className="glass-panel px-4 py-2 text-xs font-semibold text-white/90 hover:bg-white/10 hover:text-white transition-all"
                  >
                    &larr; Back to Forecast
                  </button>
                </div>

                <WeatherMap
                  location={weatherData.location}
                  weatherData={weatherData}
                  unit={unit}
                  onSelectCoordinates={handleSelectCoordinates}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Favorites / Saved Locations Modal */}
      <SavedLocationsModal
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        favorites={favorites}
        onSelectLocation={handleSelectLocation}
        onRemoveFavorite={handleRemoveFavorite}
        currentLocationId={location.id}
      />

      {/* Footer */}
      <footer className="mt-12 border-t border-white/[0.08] bg-[#050614]/80 backdrop-blur-xl py-6 text-center text-xs text-white/40">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-white/80">AeroCast Weather</span>
            <span>•</span>
            <span>Real-time global meteorological telemetry</span>
          </div>
          <div className="flex items-center gap-4 text-white/40">
            <span>Powered by Open-Meteo &amp; Leaflet</span>
            <span>•</span>
            <span>Live Sync</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
