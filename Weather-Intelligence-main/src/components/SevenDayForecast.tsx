import React, { useState } from 'react';
import { DailyForecastItem, TemperatureUnit } from '../types';
import {
  getWeatherCondition,
  formatTemp,
  formatDayName,
  formatWindSpeed,
  getUvRisk,
} from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';
import {
  Calendar,
  Droplets,
  Wind,
  Sun,
  Sunrise,
  Sunset,
  ChevronDown,
  ChevronUp,
  Compass,
} from 'lucide-react';

interface SevenDayForecastProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
  timezone?: string;
}

export const SevenDayForecast: React.FC<SevenDayForecastProps> = ({
  daily,
  unit,
  timezone,
}) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  // Find min and max across all 7 days for the visual temperature range bars
  const minTempWeek = Math.min(...daily.map((d) => d.temperatureMin));
  const maxTempWeek = Math.max(...daily.map((d) => d.temperatureMax));
  const tempRange = Math.max(1, maxTempWeek - minTempWeek);

  return (
    <div
      id="seven-day-forecast-section"
      className="glass-panel p-6 sm:p-7"
    >
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-400/10 text-[#4FC3F7]">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white tracking-tight">7-Day Forecast</h2>
            <p className="text-xs text-white/50 font-light">Daily high/low temperature &amp; precipitation trajectory</p>
          </div>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-mono text-white/70 border border-white/10">
          7 Days
        </span>
      </div>

      {/* Forecast list */}
      <div className="mt-4 divide-y divide-white/[0.06]">
        {daily.map((item, index) => {
          const condition = getWeatherCondition(item.weatherCode, true);
          const dayInfo = formatDayName(item.date, index, timezone);
          const isExpanded = expandedIndex === index;
          const uvRisk = getUvRisk(item.uvIndexMax);

          // Calculate bar offsets
          const leftPercent = ((item.temperatureMin - minTempWeek) / tempRange) * 100;
          const widthPercent = Math.max(
            15,
            ((item.temperatureMax - item.temperatureMin) / tempRange) * 100
          );

          return (
            <div key={item.date} className="py-2.5 transition-colors">
              <button
                onClick={() => setExpandedIndex(isExpanded ? null : index)}
                className={`flex w-full items-center justify-between rounded-2xl p-2.5 text-left transition-all ${
                  dayInfo.isToday ? 'bg-white/[0.04] border border-white/[0.08]' : 'hover:bg-white/[0.03]'
                }`}
              >
                {/* Day name & Date */}
                <div className="w-28 sm:w-36">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        dayInfo.isToday ? 'text-[#4FC3F7]' : 'text-white'
                      }`}
                    >
                      {dayInfo.short}
                    </span>
                    {dayInfo.isToday && (
                      <span className="rounded-full bg-blue-500/20 px-2 py-0.2 text-[10px] font-bold text-[#4FC3F7] border border-[#4FC3F7]/30">
                        NOW
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-white/40 font-light">
                    {new Date(item.date + 'T12:00:00').toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </div>

                {/* Weather condition & rain chance */}
                <div className="flex items-center gap-2.5 sm:w-44">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-[#4FC3F7]">
                    <WeatherIcon name={condition.iconName} className="h-5 w-5" />
                  </div>
                  <div className="hidden text-xs sm:block">
                    <div className="font-medium text-white/90 line-clamp-1">{condition.label}</div>
                    {item.precipitationProbabilityMax > 0 ? (
                      <div className="flex items-center gap-1 text-[11px] text-[#4FC3F7]">
                        <Droplets className="h-3 w-3" />
                        <span>{item.precipitationProbabilityMax}% rain</span>
                      </div>
                    ) : (
                      <div className="text-[11px] text-white/40">Dry</div>
                    )}
                  </div>
                </div>

                {/* Visual Temperature Range Bar */}
                <div className="flex flex-1 items-center gap-2 px-2 sm:px-6">
                  <span className="w-8 text-right font-mono text-xs font-medium text-white/50">
                    {formatTemp(item.temperatureMin, unit)}
                  </span>

                  {/* Horizontal Bar */}
                  <div className="relative h-2 flex-1 rounded-full bg-white/10">
                    <div
                      className="absolute h-full rounded-full bg-gradient-to-r from-[#4FC3F7] via-sky-300 to-rose-400 shadow-sm shadow-[#4FC3F7]/30"
                      style={{
                        left: `${Math.max(0, Math.min(85, leftPercent))}%`,
                        width: `${Math.min(100, widthPercent)}%`,
                      }}
                    />
                  </div>

                  <span className="w-8 text-left font-mono text-xs font-bold text-white">
                    {formatTemp(item.temperatureMax, unit)}
                  </span>
                </div>

                {/* Expand / Collapse Icon */}
                <div className="ml-2 text-white/40">
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-[#4FC3F7]" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </button>

              {/* Expanded Detail Panel */}
              {isExpanded && (
                <div className="glass-panel-subtle mt-2 grid grid-cols-2 gap-3.5 p-4 sm:grid-cols-4 bg-white/[0.02]">
                  {/* Rain sum */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-white/50">
                      <Droplets className="h-3.5 w-3.5 text-[#4FC3F7]" />
                      <span className="text-[11px] uppercase tracking-wider">Rain Sum</span>
                    </div>
                    <div className="font-semibold text-white text-sm">
                      {item.precipitationSum} mm ({item.precipitationHours} hrs)
                    </div>
                    <div className="text-[11px] text-white/40">
                      Peak risk: {item.precipitationProbabilityMax}%
                    </div>
                  </div>

                  {/* Max Wind */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-white/50">
                      <Wind className="h-3.5 w-3.5 text-[#4FC3F7]" />
                      <span className="text-[11px] uppercase tracking-wider">Max Wind</span>
                    </div>
                    <div className="font-semibold text-white text-sm">
                      {formatWindSpeed(item.windSpeedMax, unit)}
                    </div>
                    <div className="text-[11px] text-white/40">
                      Gusts: {formatWindSpeed(item.windGustsMax, unit)}
                    </div>
                  </div>

                  {/* UV Max */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-white/50">
                      <Sun className="h-3.5 w-3.5 text-amber-400" />
                      <span className="text-[11px] uppercase tracking-wider">UV Max</span>
                    </div>
                    <div className="font-semibold text-white text-sm">
                      {item.uvIndexMax.toFixed(1)} ({uvRisk.level})
                    </div>
                    <div className="text-[11px] text-white/40 truncate">
                      {uvRisk.advice.split('.')[0]}
                    </div>
                  </div>

                  {/* Sun Times */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-white/50">
                      <Sunrise className="h-3.5 w-3.5 text-orange-400" />
                      <span className="text-[11px] uppercase tracking-wider">Sunrise / Set</span>
                    </div>
                    <div className="font-semibold text-white text-sm">
                      {item.sunrise ? new Date(item.sunrise).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '--'}
                    </div>
                    <div className="text-[11px] text-white/40">
                      Sunset: {item.sunset ? new Date(item.sunset).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '--'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
