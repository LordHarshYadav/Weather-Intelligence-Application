import React from 'react';
import { FullWeatherData, TemperatureUnit } from '../types';
import {
  getWeatherCondition,
  formatTemp,
  formatWindSpeed,
  getWindDirection,
  getUvRisk,
  calculateSunPosition,
} from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';
import {
  Droplets,
  Wind,
  Compass,
  Gauge,
  Eye,
  Sun,
  Sunrise,
  Sunset,
  ArrowUp,
  ArrowDown,
  Sparkles,
  MapPin,
} from 'lucide-react';

interface CurrentWeatherCardProps {
  weatherData: FullWeatherData;
  unit: TemperatureUnit;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  weatherData,
  unit,
}) => {
  const { current, daily, location, timezone } = weatherData;
  const condition = getWeatherCondition(current.weatherCode, current.isDay);
  const todayDaily = daily[0];
  const uvRisk = getUvRisk(current.uvIndex);
  const sunPosition = calculateSunPosition(todayDaily?.sunrise, todayDaily?.sunset, timezone);

  // Dynamic atmospheric gradient
  const getAtmosphericGlow = () => {
    switch (condition.theme) {
      case 'clear-day':
        return 'from-amber-500/15 via-sky-500/10 to-transparent border-amber-500/30';
      case 'clear-night':
        return 'from-indigo-500/15 via-purple-500/10 to-transparent border-indigo-500/30';
      case 'rain':
        return 'from-blue-600/20 via-cyan-500/10 to-transparent border-blue-500/30';
      case 'snow':
        return 'from-sky-300/15 via-slate-400/10 to-transparent border-sky-300/30';
      case 'thunderstorm':
        return 'from-purple-600/25 via-yellow-500/10 to-transparent border-purple-500/40';
      default:
        return 'from-slate-700/20 via-slate-800/10 to-transparent border-slate-700/40';
    }
  };

  return (
    <div
      id="current-weather-card"
      className="glass-panel relative overflow-hidden p-6 sm:p-8 lg:p-10 transition-all duration-700"
    >
      {/* Immersive Background Radial Ambient Glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 rounded-full bg-[#4FC3F7]/15 blur-[100px]" />
      <div className="pointer-events-none absolute -left-10 -bottom-10 h-64 w-64 rounded-full bg-blue-600/10 blur-[100px]" />

      {/* Top Header info */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1 bg-blue-500/20 text-[#4FC3F7] rounded-full text-xs font-bold uppercase tracking-wider ring-1 ring-[#4FC3F7]/30">
              Live Now
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {location.name}
          </h1>
          <p className="text-sm text-white/50 font-light mt-0.5">
            {[location.admin1, location.country].filter(Boolean).join(', ')}
          </p>
        </div>

        {/* Condition Badge */}
        <div className="flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 backdrop-blur-xl shadow-lg">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#4FC3F7]/10 text-[#4FC3F7] shadow-inner">
            <WeatherIcon name={condition.iconName} className="h-6 w-6" />
          </div>
          <div className="text-left">
            <div className="text-sm font-semibold text-white">{condition.label}</div>
            <div className="text-xs text-white/50">{condition.description}</div>
          </div>
        </div>
      </div>

      {/* Center Main Temp Display & Highlights */}
      <div className="relative z-10 grid grid-cols-1 gap-8 pt-8 lg:grid-cols-12 lg:items-center">
        {/* Massive Temp Display (5 cols) */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <div>
            <div className="font-display text-7xl sm:text-8xl font-light tracking-tight text-white temp-glow">
              {formatTemp(current.temperature, unit)}
            </div>
            <p className="text-2xl text-white/80 font-normal mt-2">
              {condition.label}
            </p>
          </div>

          {/* Sub-telemetry real-feel / min-max */}
          <div className="mt-6 flex flex-wrap gap-6 sm:gap-8 border-t border-white/[0.06] pt-5">
            <div className="flex flex-col">
              <span className="text-[10px] text-white/40 uppercase tracking-widest font-semibold mb-1">
                Real Feel
              </span>
              <span className="text-lg font-medium text-white">
                {formatTemp(current.apparentTemperature, unit)}
              </span>
            </div>

            {todayDaily && (
              <div className="flex flex-col">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-semibold mb-1">
                  Daily Range
                </span>
                <span className="text-lg font-medium text-white flex items-center gap-1">
                  <span className="text-rose-400 font-semibold">{formatTemp(todayDaily.temperatureMax, unit)}</span>
                  <span className="text-white/30">/</span>
                  <span className="text-[#4FC3F7] font-semibold">{formatTemp(todayDaily.temperatureMin, unit)}</span>
                </span>
              </div>
            )}

            <div className="flex flex-col">
              <span className="text-[10px] text-white/40 uppercase tracking-widest font-semibold mb-1">
                Precipitation
              </span>
              <span className="text-lg font-medium text-white">
                {current.precipitation} mm
              </span>
            </div>
          </div>
        </div>

        {/* 3 Core Highlight Cards: Wind, Humidity, UV (7 cols) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          {/* Wind Speed & Direction */}
          <div className="glass-panel-subtle p-5 flex flex-col justify-between transition-all hover:bg-white/[0.04]">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-full bg-[#4FC3F7]/10 flex items-center justify-center">
                <Wind className="h-5 w-5 text-[#4FC3F7]" />
              </div>
              <span className="text-white/40 text-[10px] uppercase tracking-widest font-semibold">
                Wind
              </span>
            </div>
            <div className="mt-4">
              <div className="font-display text-2xl font-semibold text-white">
                {formatWindSpeed(current.windSpeed, unit)}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-white/50">
                <Compass
                  className="h-3.5 w-3.5 text-[#4FC3F7] transition-transform"
                  style={{ transform: `rotate(${current.windDirection}deg)` }}
                />
                <span>{getWindDirection(current.windDirection)} ({current.windDirection}°)</span>
              </div>
              <div className="mt-0.5 text-[10px] text-white/40">
                Gusts: {formatWindSpeed(current.windGusts, unit)}
              </div>
            </div>
          </div>

          {/* Humidity Level */}
          <div className="glass-panel-subtle p-5 flex flex-col justify-between transition-all hover:bg-white/[0.04]">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-full bg-[#4FC3F7]/10 flex items-center justify-center">
                <Droplets className="h-5 w-5 text-[#4FC3F7]" />
              </div>
              <span className="text-white/40 text-[10px] uppercase tracking-widest font-semibold">
                Humidity
              </span>
            </div>
            <div className="mt-4">
              <div className="font-display text-2xl font-semibold text-white">
                {current.relativeHumidity}<span className="text-sm font-normal text-white/40">%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#4FC3F7] to-blue-500"
                  style={{ width: `${Math.min(100, current.relativeHumidity)}%` }}
                />
              </div>
              <div className="mt-1.5 text-[10px] text-white/50">
                {current.relativeHumidity < 30
                  ? 'Dry atmosphere'
                  : current.relativeHumidity <= 60
                  ? 'Optimal comfort'
                  : 'Humid air'}
              </div>
            </div>
          </div>

          {/* UV Index */}
          <div className="glass-panel-subtle p-5 flex flex-col justify-between transition-all hover:bg-white/[0.04]">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-full bg-[#4FC3F7]/10 flex items-center justify-center">
                <Sun className="h-5 w-5 text-[#4FC3F7]" />
              </div>
              <span className="text-white/40 text-[10px] uppercase tracking-widest font-semibold">
                UV Index
              </span>
            </div>
            <div className="mt-4">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-semibold text-white">
                  {current.uvIndex.toFixed(1)}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${uvRisk.color}`}>
                  {uvRisk.level}
                </span>
              </div>
              <p className="mt-2 text-[10px] text-white/50 line-clamp-2">
                {uvRisk.advice}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Daylight Journey Arc / Sunrise & Sunset Footer */}
      {todayDaily?.sunrise && todayDaily?.sunset && (
        <div className="glass-panel-subtle mt-8 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-white/60">
            <div className="flex items-center gap-2">
              <Sunrise className="h-4 w-4 text-[#4FC3F7]" />
              <span>Sunrise: <strong className="text-white font-medium">{sunPosition.formattedSunrise}</strong></span>
            </div>

            <span className="text-[11px] font-medium text-white/40 tracking-wider">
              {sunPosition.isNight ? 'Night Horizon' : `${sunPosition.progress}% Daylight Elapsed`}
            </span>

            <div className="flex items-center gap-2">
              <Sunset className="h-4 w-4 text-orange-400" />
              <span>Sunset: <strong className="text-white font-medium">{sunPosition.formattedSunset}</strong></span>
            </div>
          </div>

          {/* Visual Sunlight Track */}
          <div className="relative mt-3 h-2 w-full rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4FC3F7] via-sky-300 to-orange-400 shadow-sm shadow-[#4FC3F7]/30"
              style={{ width: `${sunPosition.progress}%` }}
            />
            {/* Moving Sun indicator */}
            {!sunPosition.isNight && (
              <div
                className="absolute -top-1.5 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-[#4FC3F7] text-[#050614] shadow-lg shadow-[#4FC3F7]/60 ring-2 ring-[#050614] transition-all"
                style={{ left: `${sunPosition.progress}%` }}
              >
                <Sun className="h-3 w-3" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
