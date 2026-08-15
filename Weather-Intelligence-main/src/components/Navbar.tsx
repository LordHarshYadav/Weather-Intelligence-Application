import React, { useEffect, useState } from 'react';
import { FullWeatherData, TemperatureUnit, LocationData } from '../types';
import { formatLocalTime } from '../utils/weatherUtils';
import {
  CloudSun,
  Navigation,
  RotateCw,
  Heart,
  Layers,
  MapPin,
  Clock,
  Sparkles,
} from 'lucide-react';

interface NavbarProps {
  weatherData: FullWeatherData | null;
  unit: TemperatureUnit;
  onToggleUnit: (unit: TemperatureUnit) => void;
  onLocateMe: () => void;
  isLocating: boolean;
  onRefresh: () => void;
  isRefreshing: boolean;
  onOpenFavorites: () => void;
  favoriteCount: number;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  activeView: 'dashboard' | 'map';
  onSelectView: (view: 'dashboard' | 'map') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  weatherData,
  unit,
  onToggleUnit,
  onLocateMe,
  isLocating,
  onRefresh,
  isRefreshing,
  onOpenFavorites,
  favoriteCount,
  isFavorite,
  onToggleFavorite,
  activeView,
  onSelectView,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      if (weatherData?.timezone) {
        setCurrentTime(formatLocalTime(weatherData.timezone));
      } else {
        setCurrentTime(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
      }
    };
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, [weatherData?.timezone]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#050614]/70 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Left Branding */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 shadow-lg shadow-blue-500/25 ring-1 ring-white/20">
            <CloudSun className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                Weather <span className="text-[#4FC3F7]">Intelligence</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4FC3F7]/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase text-[#4FC3F7] ring-1 ring-[#4FC3F7]/30">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4FC3F7] animate-pulse" />
                Live Radar
              </span>
            </div>
            <p className="hidden text-xs text-white/40 sm:block font-light">
              Atmospheric telemetry &amp; 7-day live forecast
            </p>
          </div>
        </div>

        {/* Center View Tabs on Medium+ Screens */}
        <div className="hidden items-center rounded-full bg-white/[0.04] p-1 border border-white/[0.08] backdrop-blur-xl md:flex">
          <button
            id="nav-view-dashboard"
            onClick={() => onSelectView('dashboard')}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              activeView === 'dashboard'
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <CloudSun className="h-3.5 w-3.5" />
            Overview &amp; Forecast
          </button>
          <button
            id="nav-view-map"
            onClick={() => onSelectView('map')}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              activeView === 'map'
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Interactive Map
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active city time pill */}
          {weatherData && (
            <div className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-white/70 backdrop-blur-md lg:flex">
              <Clock className="h-3.5 w-3.5 text-[#4FC3F7]" />
              <span className="font-medium text-white">{currentTime}</span>
              <span className="text-[10px] text-white/40 font-mono">
                {weatherData.location.timezone ? weatherData.location.timezone.split('/')[1]?.replace('_', ' ') : ''}
              </span>
            </div>
          )}

          {/* Unit Toggle */}
          <div className="flex items-center rounded-full border border-white/[0.08] bg-white/[0.03] p-0.5 backdrop-blur-md">
            <button
              id="unit-celsius-btn"
              onClick={() => onToggleUnit('celsius')}
              className={`rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                unit === 'celsius'
                  ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              °C
            </button>
            <button
              id="unit-fahrenheit-btn"
              onClick={() => onToggleUnit('fahrenheit')}
              className={`rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                unit === 'fahrenheit'
                  ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              °F
            </button>
          </div>

          {/* Geolocation Button */}
          <button
            id="locate-me-btn"
            onClick={onLocateMe}
            disabled={isLocating}
            title="Use current location"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/70 transition-all hover:border-[#4FC3F7]/50 hover:bg-[#4FC3F7]/10 hover:text-[#4FC3F7] disabled:opacity-50"
          >
            <Navigation className={`h-4 w-4 ${isLocating ? 'animate-spin text-[#4FC3F7]' : ''}`} />
          </button>

          {/* Favorite Toggle for current city */}
          {weatherData && (
            <button
              id="favorite-toggle-btn"
              onClick={onToggleFavorite}
              title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                isFavorite
                  ? 'border-rose-500/30 bg-rose-500/15 text-rose-400 hover:bg-rose-500/25'
                  : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:border-rose-500/30 hover:text-rose-400'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          )}

          {/* Saved cities menu */}
          <button
            id="open-favorites-btn"
            onClick={onOpenFavorites}
            title="Saved Locations"
            className="relative flex h-8 items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 text-xs font-medium text-white/80 hover:border-white/20 hover:bg-white/10 transition-all"
          >
            <MapPin className="h-3.5 w-3.5 text-[#4FC3F7]" />
            <span className="hidden sm:inline">Saved</span>
            {favoriteCount > 0 && (
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white shadow-sm shadow-blue-500/50">
                {favoriteCount}
              </span>
            )}
          </button>

          {/* Refresh button */}
          <button
            id="refresh-weather-btn"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh weather"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/60 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <RotateCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#4FC3F7]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Tab switcher bar */}
      <div className="flex border-t border-white/[0.08] px-4 py-1.5 md:hidden bg-[#050614]/80">
        <button
          onClick={() => onSelectView('dashboard')}
          className={`flex-1 py-1.5 text-center text-xs font-semibold rounded-full transition-all ${
            activeView === 'dashboard' ? 'bg-blue-500/20 text-[#4FC3F7] font-bold' : 'text-white/50'
          }`}
        >
          Overview &amp; Forecast
        </button>
        <button
          onClick={() => onSelectView('map')}
          className={`flex-1 py-1.5 text-center text-xs font-semibold rounded-full transition-all ${
            activeView === 'map' ? 'bg-blue-500/20 text-[#4FC3F7] font-bold' : 'text-white/50'
          }`}
        >
          Interactive Radar Map
        </button>
      </div>
    </header>
  );
};
