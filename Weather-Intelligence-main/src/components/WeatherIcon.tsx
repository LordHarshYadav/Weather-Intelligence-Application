import React from 'react';
import {
  Sun,
  SunMedium,
  Moon,
  MoonStar,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudFog,
  CloudLightning,
  CloudDrizzle,
  Snowflake,
  CloudRainWind,
  CloudHail,
  Wind,
  Droplets,
  Eye,
  Compass,
  Gauge,
  Thermometer,
  Umbrella,
  Shirt,
  Activity,
  MapPin,
  Search,
  Heart,
  Layers,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Navigation,
  Check,
  X,
  ChevronRight,
  ChevronDown,
  Info,
} from 'lucide-react';

interface WeatherIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ name, className = 'w-6 h-6', size }) => {
  const iconProps = { className, size };

  switch (name) {
    case 'Sun':
      return <Sun {...iconProps} className={`${className} text-amber-400`} />;
    case 'SunMedium':
      return <SunMedium {...iconProps} className={`${className} text-amber-300`} />;
    case 'Moon':
      return <Moon {...iconProps} className={`${className} text-indigo-300`} />;
    case 'MoonStar':
      return <MoonStar {...iconProps} className={`${className} text-indigo-200`} />;
    case 'CloudSun':
      return <CloudSun {...iconProps} className={`${className} text-amber-400`} />;
    case 'CloudMoon':
      return <CloudMoon {...iconProps} className={`${className} text-indigo-300`} />;
    case 'Cloud':
      return <Cloud {...iconProps} className={`${className} text-slate-300`} />;
    case 'CloudRain':
      return <CloudRain {...iconProps} className={`${className} text-sky-400`} />;
    case 'CloudRainWind':
      return <CloudRainWind {...iconProps} className={`${className} text-blue-400`} />;
    case 'CloudDrizzle':
      return <CloudDrizzle {...iconProps} className={`${className} text-cyan-400`} />;
    case 'CloudSnow':
      return <CloudSnow {...iconProps} className={`${className} text-sky-200`} />;
    case 'Snowflake':
      return <Snowflake {...iconProps} className={`${className} text-cyan-200`} />;
    case 'CloudLightning':
      return <CloudLightning {...iconProps} className={`${className} text-yellow-400`} />;
    case 'CloudHail':
      return <CloudHail {...iconProps} className={`${className} text-teal-300`} />;
    case 'CloudFog':
      return <CloudFog {...iconProps} className={`${className} text-slate-400`} />;
    case 'Wind':
      return <Wind {...iconProps} className={`${className} text-sky-300`} />;
    case 'Droplets':
      return <Droplets {...iconProps} className={`${className} text-blue-400`} />;
    case 'Eye':
      return <Eye {...iconProps} className={`${className} text-teal-400`} />;
    case 'Compass':
      return <Compass {...iconProps} className={`${className} text-violet-400`} />;
    case 'Gauge':
      return <Gauge {...iconProps} className={`${className} text-emerald-400`} />;
    case 'Thermometer':
      return <Thermometer {...iconProps} className={`${className} text-rose-400`} />;
    case 'Umbrella':
      return <Umbrella {...iconProps} className={`${className} text-sky-400`} />;
    case 'Shirt':
      return <Shirt {...iconProps} className={`${className} text-purple-400`} />;
    case 'Activity':
      return <Activity {...iconProps} className={`${className} text-emerald-400`} />;
    case 'MapPin':
      return <MapPin {...iconProps} className={`${className} text-rose-400`} />;
    case 'Search':
      return <Search {...iconProps} className={`${className} text-slate-400`} />;
    case 'Heart':
      return <Heart {...iconProps} className={`${className} text-rose-500`} />;
    case 'Layers':
      return <Layers {...iconProps} className={`${className} text-sky-400`} />;
    case 'Play':
      return <Play {...iconProps} className={`${className} text-sky-400`} />;
    case 'Pause':
      return <Pause {...iconProps} className={`${className} text-sky-400`} />;
    case 'RotateCcw':
      return <RotateCcw {...iconProps} className={`${className} text-slate-400`} />;
    case 'Sparkles':
      return <Sparkles {...iconProps} className={`${className} text-amber-400`} />;
    case 'Navigation':
      return <Navigation {...iconProps} className={`${className} text-sky-400`} />;
    case 'Check':
      return <Check {...iconProps} className={`${className} text-emerald-400`} />;
    case 'X':
      return <X {...iconProps} className={`${className} text-slate-400`} />;
    case 'ChevronRight':
      return <ChevronRight {...iconProps} className={`${className} text-slate-400`} />;
    case 'ChevronDown':
      return <ChevronDown {...iconProps} className={`${className} text-slate-400`} />;
    case 'Info':
      return <Info {...iconProps} className={`${className} text-sky-400`} />;
    default:
      return <Sun {...iconProps} className={`${className} text-amber-400`} />;
  }
};
