import React from 'react';
import { FullWeatherData } from '../types';
import { generateWeatherInsights } from '../utils/weatherUtils';
import { Sparkles, Shirt, Umbrella, Wind, Activity, Smile } from 'lucide-react';

interface WeatherInsightsProps {
  weatherData: FullWeatherData;
}

export const WeatherInsights: React.FC<WeatherInsightsProps> = ({ weatherData }) => {
  const { current, daily, airQuality } = weatherData;
  const insights = generateWeatherInsights(current, daily[0], airQuality);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Shirt':
        return <Shirt className="h-5 w-5 text-purple-400" />;
      case 'Umbrella':
        return <Umbrella className="h-5 w-5 text-sky-400" />;
      case 'Wind':
        return <Wind className="h-5 w-5 text-violet-400" />;
      case 'Activity':
        return <Activity className="h-5 w-5 text-emerald-400" />;
      default:
        return <Smile className="h-5 w-5 text-amber-400" />;
    }
  };

  return (
    <div id="weather-insights-section" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-400/10 text-[#4FC3F7]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white tracking-tight">
              Atmospheric Advisory &amp; Insights
            </h2>
            <p className="text-xs text-white/50 font-light">Daily meteorology and lifestyle recommendations</p>
          </div>
        </div>
        <span className="text-xs text-white/40 font-mono">Live Advisory</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {insights.map((insight, idx) => (
          <div
            key={idx}
            className="glass-panel p-5 flex flex-col justify-between transition-all hover:bg-white/[0.04]"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] border border-white/[0.08]">
                  {getIcon(insight.icon)}
                </div>
                <span
                  className={`rounded-full border px-3 py-0.5 text-[10px] font-semibold tracking-wider ${insight.badgeColor}`}
                >
                  {insight.badge}
                </span>
              </div>

              <h3 className="mt-4 font-display text-base font-semibold text-white">
                {insight.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/60 font-light">
                {insight.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
