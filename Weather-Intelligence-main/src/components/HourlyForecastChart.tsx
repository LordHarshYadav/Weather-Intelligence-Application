import React, { useState } from 'react';
import { HourlyForecastItem, TemperatureUnit } from '../types';
import {
  formatTemp,
  formatWindSpeed,
  getWeatherCondition,
  getWindDirection,
  toFahrenheit,
} from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Bar,
  ComposedChart,
} from 'recharts';
import { Clock, Droplets, Wind, Thermometer, ChevronRight } from 'lucide-react';

interface HourlyForecastChartProps {
  hourly: HourlyForecastItem[];
  unit: TemperatureUnit;
  timezone?: string;
}

export const HourlyForecastChart: React.FC<HourlyForecastChartProps> = ({
  hourly,
  unit,
  timezone,
}) => {
  const [metricMode, setMetricMode] = useState<'temp' | 'precip' | 'wind'>('temp');

  // Limit to next 24 hours for chart readability
  const displayHours = hourly.slice(0, 24);

  const chartData = displayHours.map((item, index) => {
    const d = new Date(item.time);
    const hourFormatted = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: true,
      timeZone: timezone,
    }).format(d);

    const tempVal = unit === 'fahrenheit' ? toFahrenheit(item.temperature) : Math.round(item.temperature);
    const feelsVal = unit === 'fahrenheit' ? toFahrenheit(item.apparentTemperature) : Math.round(item.apparentTemperature);

    return {
      index,
      time: hourFormatted,
      fullTime: item.time,
      temp: tempVal,
      feelsLike: feelsVal,
      precipitation: item.precipitation,
      precipProb: item.precipitationProbability,
      windSpeed: Math.round(unit === 'fahrenheit' ? item.windSpeed * 0.621371 : item.windSpeed),
      windDirection: item.windDirection,
      humidity: item.relativeHumidity,
      weatherCode: item.weatherCode,
      isDay: item.isDay,
    };
  });

  return (
    <div
      id="hourly-forecast-section"
      className="glass-panel p-6 md:p-7 shadow-2xl"
    >
      {/* Header with Metric Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/10 text-[#4FC3F7]">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white tracking-tight">Hourly Trend</h2>
            <p className="text-xs text-white/50 font-light">Next 24-hour meteorological trajectory</p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex items-center rounded-full bg-[#050614]/80 p-1 border border-white/10 backdrop-blur-xl">
          <button
            onClick={() => setMetricMode('temp')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              metricMode === 'temp'
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30 ring-1 ring-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Thermometer className="h-3.5 w-3.5" />
            <span>Temp (°{unit === 'fahrenheit' ? 'F' : 'C'})</span>
          </button>
          <button
            onClick={() => setMetricMode('precip')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              metricMode === 'precip'
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30 ring-1 ring-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Droplets className="h-3.5 w-3.5" />
            <span>Rain (%)</span>
          </button>
          <button
            onClick={() => setMetricMode('wind')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              metricMode === 'wind'
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30 ring-1 ring-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Wind className="h-3.5 w-3.5" />
            <span>Wind ({unit === 'fahrenheit' ? 'mph' : 'km/h'})</span>
          </button>
        </div>
      </div>

      {/* Chart visualization */}
      <div className="mt-6 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {metricMode === 'temp' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4FC3F7" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#4FC3F7" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="feelsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#fbbf24" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                stroke="rgba(255, 255, 255, 0.4)"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }}
              />
              <YAxis
                stroke="rgba(255, 255, 255, 0.4)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={['dataMin - 2', 'dataMax + 2']}
                tickFormatter={(val) => `${val}°`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    const condition = getWeatherCondition(data.weatherCode, data.isDay);
                    return (
                      <div className="rounded-2xl border border-white/15 bg-[#050614]/95 p-3.5 shadow-2xl backdrop-blur-xl">
                        <div className="text-xs font-semibold text-white/70">{data.time}</div>
                        <div className="mt-1 flex items-center gap-2 text-sm">
                          <WeatherIcon name={condition.iconName} className="h-4 w-4" />
                          <span className="font-bold text-[#4FC3F7]">{data.temp}°</span>
                          <span className="text-xs text-white/50">Feels {data.feelsLike}°</span>
                        </div>
                        <div className="mt-1.5 text-[11px] text-white/40">
                          Humidity: {data.humidity}% | Rain: {data.precipProb}%
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="#4FC3F7"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#tempGradient)"
                name="Temperature"
              />
              <Area
                type="monotone"
                dataKey="feelsLike"
                stroke="#fbbf24"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#feelsGradient)"
                name="Feels Like"
              />
            </AreaChart>
          ) : metricMode === 'precip' ? (
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="rainGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0.3} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="rgba(255, 255, 255, 0.4)" fontSize={11} tickLine={false} axisLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }} />
              <YAxis stroke="rgba(255, 255, 255, 0.4)" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} tickFormatter={(val) => `${val}%`} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="rounded-2xl border border-white/15 bg-[#050614]/95 p-3.5 shadow-2xl backdrop-blur-xl">
                        <div className="text-xs font-semibold text-white/70">{data.time}</div>
                        <div className="mt-1 text-sm font-bold text-[#4FC3F7]">
                          {data.precipProb}% Probability
                        </div>
                        <div className="text-xs text-white/50">
                          Rain Amount: {data.precipitation} mm
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="precipProb" fill="url(#rainGradient)" radius={[4, 4, 0, 0]} name="Rain Chance" />
            </ComposedChart>
          ) : (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="rgba(255, 255, 255, 0.4)" fontSize={11} tickLine={false} axisLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }} />
              <YAxis stroke="rgba(255, 255, 255, 0.4)" fontSize={11} tickLine={false} axisLine={false} domain={[0, 'dataMax + 10']} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="rounded-2xl border border-white/15 bg-[#050614]/95 p-3.5 shadow-2xl backdrop-blur-xl">
                        <div className="text-xs font-semibold text-white/70">{data.time}</div>
                        <div className="mt-1 text-sm font-bold text-purple-400">
                          {data.windSpeed} {unit === 'fahrenheit' ? 'mph' : 'km/h'}
                        </div>
                        <div className="text-xs text-white/50">
                          Direction: {getWindDirection(data.windDirection)} ({data.windDirection}°)
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="windSpeed" stroke="#a855f7" strokeWidth={3} fill="url(#windGradient)" />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Horizontal Scrollable Hourly Cards */}
      <div className="mt-6 flex gap-2.5 overflow-x-auto pb-2 pt-1 scrollbar-thin">
        {displayHours.map((item, idx) => {
          const condition = getWeatherCondition(item.weatherCode, item.isDay);
          const d = new Date(item.time);
          const hourLabel = idx === 0 ? 'Now' : new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: true, timeZone: timezone }).format(d);

          return (
            <div
              key={item.time}
              className={`flex flex-col items-center justify-between rounded-2xl border p-3 min-w-[78px] text-center transition-all ${
                idx === 0
                  ? 'border-[#4FC3F7]/40 bg-blue-500/10 shadow-lg shadow-blue-500/10 ring-1 ring-[#4FC3F7]/20'
                  : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]'
              }`}
            >
              <span className={`text-xs font-semibold ${idx === 0 ? 'text-[#4FC3F7] font-bold' : 'text-white/60'}`}>
                {hourLabel}
              </span>

              <div className="my-2 flex h-8 w-8 items-center justify-center">
                <WeatherIcon name={condition.iconName} className="h-6 w-6" />
              </div>

              <span className="font-display text-sm font-semibold text-white">
                {formatTemp(item.temperature, unit)}
              </span>

              {item.precipitationProbability > 0 ? (
                <div className="mt-1 flex items-center gap-0.5 text-[10px] font-semibold text-[#4FC3F7]">
                  <Droplets className="h-2.5 w-2.5" />
                  <span>{item.precipitationProbability}%</span>
                </div>
              ) : (
                <span className="mt-1 text-[10px] text-white/30">0%</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
