import React from 'react';
import { FullWeatherData, TemperatureUnit } from '../types';
import {
  formatTemp,
  formatWindSpeed,
  getWindDirection,
  getAqiStatus,
  getUvRisk,
} from '../utils/weatherUtils';
import {
  Wind,
  Droplets,
  Sun,
  Activity,
  Gauge,
  Eye,
  Compass,
  Thermometer,
  Cloud,
  ShieldCheck,
  Mountain,
  AlertTriangle,
} from 'lucide-react';

interface WeatherMetricsGridProps {
  weatherData: FullWeatherData;
  unit: TemperatureUnit;
}

export const WeatherMetricsGrid: React.FC<WeatherMetricsGridProps> = ({
  weatherData,
  unit,
}) => {
  const { current, airQuality, elevation, hourly } = weatherData;
  const currentHour = hourly[0];
  const aqiInfo = airQuality ? getAqiStatus(airQuality.usAqi) : null;
  const uvRisk = getUvRisk(current.uvIndex);

  return (
    <div id="weather-metrics-grid" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-400/10 text-[#4FC3F7]">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white tracking-tight">
              Atmospheric Telemetry
            </h2>
            <p className="text-xs text-white/50 font-light">Real-time ground and sensor telemetry</p>
          </div>
        </div>
        <span className="text-xs text-white/40 font-mono">Live Feeds</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* 1. Wind & Gusts with 360 compass */}
        <div className="glass-panel p-5 flex flex-col justify-between transition-all hover:bg-white/[0.04]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#4FC3F7]">
              Wind Dynamics
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#4FC3F7]/10 flex items-center justify-center text-[#4FC3F7]">
              <Wind className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <div className="font-display text-3xl font-light text-white">
                {formatWindSpeed(current.windSpeed, unit)}
              </div>
              <div className="mt-1 text-xs text-white/60">
                Bearing: <strong className="text-white font-medium">{getWindDirection(current.windDirection)} ({current.windDirection}°)</strong>
              </div>
              <div className="text-[11px] text-white/40 mt-0.5">
                Gusts: {formatWindSpeed(current.windGusts, unit)}
              </div>
            </div>

            {/* Circular Compass Visualizer */}
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-[#050614] shadow-inner">
              <span className="absolute top-1 text-[8px] font-bold text-white/40 font-mono">N</span>
              <span className="absolute bottom-1 text-[8px] font-bold text-white/40 font-mono">S</span>
              <span className="absolute left-1 text-[8px] font-bold text-white/40 font-mono">W</span>
              <span className="absolute right-1 text-[8px] font-bold text-white/40 font-mono">E</span>
              <div
                className="h-9 w-1 bg-gradient-to-t from-[#4FC3F7] to-transparent rounded-full transition-transform duration-700 shadow-sm shadow-[#4FC3F7]"
                style={{ transform: `rotate(${current.windDirection}deg)` }}
              />
            </div>
          </div>
        </div>

        {/* 2. Humidity & Dew Point */}
        <div className="glass-panel p-5 flex flex-col justify-between transition-all hover:bg-white/[0.04]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#4FC3F7]">
              Humidity &amp; Dew Point
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-[#4FC3F7]">
              <Droplets className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <div className="font-display text-3xl font-light text-white">
              {current.relativeHumidity}<span className="text-base text-white/40 font-normal">%</span>
            </div>
            {currentHour?.dewPoint !== undefined && (
              <span className="text-xs text-white/60 font-light">
                Dew point: <strong className="text-white font-medium">{formatTemp(currentHour.dewPoint, unit)}</strong>
              </span>
            )}
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4FC3F7] to-blue-500"
              style={{ width: `${current.relativeHumidity}%` }}
            />
          </div>

          <div className="mt-2 text-[11px] text-white/50">
            {current.relativeHumidity < 30
              ? 'Dry ambient air with low moisture'
              : current.relativeHumidity < 65
              ? 'Optimal humidity index for comfort'
              : 'High moisture density in air'}
          </div>
        </div>

        {/* 3. Air Quality Index */}
        <div className="glass-panel p-5 flex flex-col justify-between transition-all hover:bg-white/[0.04]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              Air Quality Index
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>

          {airQuality && aqiInfo ? (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-light text-white">
                    {airQuality.usAqi}
                  </span>
                  <span className="text-[11px] text-white/40 font-mono">US AQI</span>
                </div>
                <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${aqiInfo.bg} ${aqiInfo.color}`}>
                  {aqiInfo.label}
                </span>
              </div>

              {/* Particulate breakdown */}
              <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-white/[0.02] border border-white/[0.06] p-2 text-center text-[10px]">
                <div>
                  <div className="text-white/40 font-mono">PM2.5</div>
                  <div className="font-medium text-white">{airQuality.pm25} µg</div>
                </div>
                <div>
                  <div className="text-white/40 font-mono">PM10</div>
                  <div className="font-medium text-white">{airQuality.pm10} µg</div>
                </div>
                <div>
                  <div className="text-white/40 font-mono">Ozone</div>
                  <div className="font-medium text-white">{airQuality.ozone} µg</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 text-xs text-white/50">
              Air sensors reporting clean atmospheric levels.
            </div>
          )}
        </div>

        {/* 4. Barometric Pressure */}
        <div className="glass-panel p-5 flex flex-col justify-between transition-all hover:bg-white/[0.04]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-violet-400">
              Barometric Pressure
            </span>
            <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400">
              <Gauge className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <div className="font-display text-3xl font-light text-white">
              {Math.round(current.pressureMsl)}
            </div>
            <span className="text-xs text-white/40 font-mono">hPa</span>
          </div>

          <div className="mt-2 flex items-center justify-between text-xs text-white/50">
            <span>Surface: {Math.round(current.surfacePressure)} hPa</span>
            {elevation !== undefined && (
              <span className="flex items-center gap-1">
                <Mountain className="h-3 w-3 text-white/40" />
                {elevation}m elev
              </span>
            )}
          </div>
          <div className="mt-2 text-[11px] text-white/40">
            {current.pressureMsl > 1020
              ? 'High pressure system (Stable, clear weather)'
              : current.pressureMsl < 1005
              ? 'Low pressure system (Unsettled, clouds likely)'
              : 'Standard atmospheric equilibrium'}
          </div>
        </div>

        {/* 5. Visibility & Cloud Cover */}
        <div className="glass-panel p-5 flex flex-col justify-between transition-all hover:bg-white/[0.04]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-teal-400">
              Visibility &amp; Cloud Cover
            </span>
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center text-teal-400">
              <Eye className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <div className="font-display text-3xl font-light text-white">
                {currentHour?.visibility ? `${Math.round(currentHour.visibility)} km` : '> 10 km'}
              </div>
              <div className="mt-1 text-xs text-white/50">
                {currentHour?.visibility && currentHour.visibility >= 10
                  ? 'Optimal horizontal clarity'
                  : 'Atmospheric haze present'}
              </div>
            </div>
            <div className="text-right">
              <div className="font-display text-xl font-medium text-white">
                {current.cloudCover}%
              </div>
              <div className="text-[10px] text-white/40 uppercase tracking-wider">Cloud Cover</div>
            </div>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-400 to-[#4FC3F7]"
              style={{ width: `${current.cloudCover}%` }}
            />
          </div>
        </div>

        {/* 6. UV Index Detailed */}
        <div className="glass-panel p-5 flex flex-col justify-between transition-all hover:bg-white/[0.04]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-amber-400">
              Solar UV Index
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
              <Sun className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="font-display text-3xl font-light text-white">
              {current.uvIndex.toFixed(1)}
            </div>
            <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${uvRisk.color}`}>
              {uvRisk.level}
            </span>
          </div>

          <div className="mt-2 text-xs text-white/60">
            {uvRisk.advice}
          </div>
          <div className="mt-1 text-[11px] text-white/40">
            Peak UV intensity typically spans noon hours.
          </div>
        </div>
      </div>
    </div>
  );
};
