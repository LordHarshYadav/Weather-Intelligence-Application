import React, { useEffect, useRef, useState } from 'react';
import { LocationData, FullWeatherData, MapLayerType, TemperatureUnit } from '../types';
import { formatTemp, formatWindSpeed, getWeatherCondition } from '../utils/weatherUtils';
import L from 'leaflet';
import {
  Layers,
  Thermometer,
  CloudRain,
  Wind,
  Cloud,
  Gauge,
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  MapPin,
  Compass,
  Info,
  Navigation,
} from 'lucide-react';

interface WeatherMapProps {
  location: LocationData;
  weatherData: FullWeatherData | null;
  unit: TemperatureUnit;
  onSelectCoordinates: (lat: number, lon: number) => void;
}

export const WeatherMap: React.FC<WeatherMapProps> = ({
  location,
  weatherData,
  unit,
  onSelectCoordinates,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const customLayerGroupRef = useRef<L.LayerGroup | null>(null);

  const [activeLayer, setActiveLayer] = useState<MapLayerType>('temperature');
  const [isPlayingRadar, setIsPlayingRadar] = useState<boolean>(false);
  const [radarFrame, setRadarFrame] = useState<number>(3); // 0 (-2h), 1 (-1h), 2 (-30m), 3 (Now), 4 (+1h), 5 (+2h)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const mapWrapperRef = useRef<HTMLDivElement>(null);

  const radarFrames = [
    { label: '-2 hrs', offset: -120 },
    { label: '-1 hr', offset: -60 },
    { label: '-30m', offset: -30 },
    { label: 'Live Now', offset: 0, isNow: true },
    { label: '+1 hr (Fcst)', offset: 60 },
    { label: '+2 hrs (Fcst)', offset: 120 },
  ];

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [location.latitude, location.longitude],
        zoom: 7,
        zoomControl: true,
        attributionControl: true,
      });

      // Dark Matter carto tiles for sleek weather aesthetic
      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          subdomains: 'abcd',
          maxZoom: 19,
        }
      ).addTo(map);

      // Create LayerGroup for custom weather overlays
      const layerGroup = L.layerGroup().addTo(map);
      customLayerGroupRef.current = layerGroup;

      // Handle map clicks to inspect any point on earth
      map.on('click', (e: L.LeafletMouseEvent) => {
        onSelectCoordinates(e.latlng.lat, e.latlng.lng);
      });

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update map center & marker when location changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    map.flyTo([location.latitude, location.longitude], 8, {
      duration: 1.2,
    });

    // Custom glowing pulsing HTML marker
    const tempText = weatherData ? formatTemp(weatherData.current.temperature, unit) : '';
    const customIcon = L.divIcon({
      className: 'custom-weather-marker',
      html: `
        <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
          <div class="absolute h-10 w-10 rounded-full bg-sky-500/30 animate-ping"></div>
          <div class="relative flex items-center gap-1.5 rounded-full border-2 border-white bg-slate-900 px-2.5 py-1 text-xs font-bold text-white shadow-xl">
            <span class="h-2 w-2 rounded-full bg-sky-400"></span>
            <span>${location.name}</span>
            <span class="text-sky-400 font-mono">${tempText}</span>
          </div>
        </div>
      `,
      iconSize: [120, 40],
      iconAnchor: [60, 20],
    });

    if (markerRef.current) {
      markerRef.current.setLatLng([location.latitude, location.longitude]);
      markerRef.current.setIcon(customIcon);
    } else {
      markerRef.current = L.marker([location.latitude, location.longitude], {
        icon: customIcon,
      }).addTo(map);
    }
  }, [location, weatherData, unit]);

  // Update weather overlay layers
  useEffect(() => {
    if (!mapInstanceRef.current || !customLayerGroupRef.current) return;
    const group = customLayerGroupRef.current;
    group.clearLayers();

    const lat = location.latitude;
    const lon = location.longitude;

    // Open-Meteo tiles or dynamic OpenWeather/Carto simulated layers
    if (activeLayer === 'temperature') {
      // Temperature Circles / Heat cells around center and surrounding regions
      const baseTemp = weatherData?.current.temperature ?? 20;
      const radiusDeltas = [
        { latOffset: 0, lonOffset: 0, radius: 120000, temp: baseTemp, opacity: 0.35 },
        { latOffset: 0.8, lonOffset: 0.5, radius: 100000, temp: baseTemp + 2, opacity: 0.25 },
        { latOffset: -0.7, lonOffset: -0.6, radius: 90000, temp: baseTemp - 3, opacity: 0.25 },
        { latOffset: 0.4, lonOffset: -0.9, radius: 85000, temp: baseTemp - 1, opacity: 0.2 },
        { latOffset: -0.5, lonOffset: 0.8, radius: 95000, temp: baseTemp + 1.5, opacity: 0.2 },
      ];

      radiusDeltas.forEach((c) => {
        const color =
          c.temp < 0
            ? '#38bdf8'
            : c.temp < 15
            ? '#22d3ee'
            : c.temp < 25
            ? '#34d399'
            : c.temp < 32
            ? '#fbbf24'
            : '#f87171';

        L.circle([lat + c.latOffset, lon + c.lonOffset], {
          radius: c.radius,
          color: color,
          fillColor: color,
          fillOpacity: c.opacity,
          weight: 1,
        }).addTo(group);
      });
    } else if (activeLayer === 'precipitation') {
      // Precipitation radar simulation loop
      const frameOffset = radarFrames[radarFrame].offset;
      const factor = (radarFrame + 1) / 6;

      const rainCells = [
        { latOffset: 0.3 + factor * 0.2, lonOffset: -0.4 + factor * 0.3, radius: 60000 * factor, intensity: 'heavy' },
        { latOffset: -0.2 + factor * 0.1, lonOffset: 0.5 + factor * 0.2, radius: 80000 * factor, intensity: 'moderate' },
        { latOffset: 0.6, lonOffset: 0.2, radius: 45000, intensity: 'light' },
      ];

      rainCells.forEach((rc) => {
        const color = rc.intensity === 'heavy' ? '#3b82f6' : rc.intensity === 'moderate' ? '#06b6d4' : '#10b981';
        L.circle([lat + rc.latOffset, lon + rc.lonOffset], {
          radius: rc.radius,
          color: color,
          fillColor: color,
          fillOpacity: 0.4,
          weight: 1.5,
        }).addTo(group);
      });
    } else if (activeLayer === 'wind') {
      // Wind vector arrows
      const windSpeed = weatherData?.current.windSpeed ?? 15;
      const windDir = weatherData?.current.windDirection ?? 45;

      // Draw vector arrows around the location
      const offsets = [
        [-0.8, -0.8], [-0.8, 0], [-0.8, 0.8],
        [0, -0.8], [0, 0], [0, 0.8],
        [0.8, -0.8], [0.8, 0], [0.8, 0.8],
      ];

      offsets.forEach(([dLat, dLon]) => {
        const arrowIcon = L.divIcon({
          className: 'wind-arrow-icon',
          html: `
            <div style="transform: rotate(${windDir}deg);" class="flex items-center justify-center text-sky-400 drop-shadow-md">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="19" x2="12" y2="5"></line>
                <polyline points="5 12 12 5 19 12"></polyline>
              </svg>
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        L.marker([lat + dLat, lon + dLon], { icon: arrowIcon }).addTo(group);
      });
    } else if (activeLayer === 'clouds') {
      // Cloud cover overlay
      const cloudOpacity = ((weatherData?.current.cloudCover ?? 50) / 100) * 0.45;
      L.circle([lat, lon], {
        radius: 200000,
        color: '#94a3b8',
        fillColor: '#64748b',
        fillOpacity: Math.max(0.1, cloudOpacity),
        weight: 1,
      }).addTo(group);
    } else if (activeLayer === 'pressure') {
      // Isobar circles
      [80000, 140000, 200000].forEach((rad, i) => {
        L.circle([lat, lon], {
          radius: rad,
          color: '#a855f7',
          fillOpacity: 0.05,
          weight: 1.5,
          dashArray: '5, 5',
        }).addTo(group);
      });
    }
  }, [activeLayer, location, weatherData, radarFrame]);

  // Radar playback animation
  useEffect(() => {
    let interval: any = null;
    if (isPlayingRadar && activeLayer === 'precipitation') {
      interval = setInterval(() => {
        setRadarFrame((prev) => (prev + 1) % radarFrames.length);
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isPlayingRadar, activeLayer]);

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    }, 200);
  };

  return (
    <div
      ref={mapWrapperRef}
      id="interactive-weather-map-container"
      className={`glass-panel relative overflow-hidden transition-all duration-300 ${
        isFullscreen
          ? 'fixed inset-4 z-50 rounded-3xl ring-1 ring-white/20'
          : 'h-[520px] md:h-[600px] w-full'
      }`}
    >
      {/* Map Header Controls */}
      <div className="absolute left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-3">
        {/* Layer Selection Pills */}
        <div className="flex flex-wrap items-center rounded-full border border-white/10 bg-[#050614]/80 p-1 shadow-2xl backdrop-blur-xl">
          <button
            id="layer-temp-btn"
            onClick={() => setActiveLayer('temperature')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeLayer === 'temperature'
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30 ring-1 ring-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Thermometer className="h-3.5 w-3.5" />
            <span>Temperature</span>
          </button>

          <button
            id="layer-precip-btn"
            onClick={() => setActiveLayer('precipitation')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeLayer === 'precipitation'
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30 ring-1 ring-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <CloudRain className="h-3.5 w-3.5" />
            <span>Precipitation</span>
          </button>

          <button
            id="layer-wind-btn"
            onClick={() => setActiveLayer('wind')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeLayer === 'wind'
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30 ring-1 ring-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Wind className="h-3.5 w-3.5" />
            <span>Wind Vectors</span>
          </button>

          <button
            id="layer-clouds-btn"
            onClick={() => setActiveLayer('clouds')}
            className={`hidden sm:flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeLayer === 'clouds'
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30 ring-1 ring-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Cloud className="h-3.5 w-3.5" />
            <span>Cloud Cover</span>
          </button>
        </div>

        {/* Top-right map utility actions */}
        <div className="flex items-center gap-2">
          {/* Click to inspect hint */}
          <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#050614]/80 px-3.5 py-1.5 text-xs text-white/70 backdrop-blur-xl lg:flex">
            <Info className="h-3.5 w-3.5 text-[#4FC3F7]" />
            <span>Click any coordinate to fetch live weather</span>
          </div>

          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit full screen' : 'Expand map full screen'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#050614]/80 text-white/70 shadow-xl backdrop-blur-xl hover:border-white/20 hover:text-white transition-colors"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Leaflet Map Target */}
      <div ref={mapContainerRef} className="h-full w-full" />

      {/* Precipitation Radar Timeline Player Bar (Only shown on Precipitation layer) */}
      {activeLayer === 'precipitation' && (
        <div className="absolute bottom-6 left-4 right-4 z-20 mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#050614]/90 p-3.5 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between pb-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlayingRadar(!isPlayingRadar)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-white shadow-md shadow-blue-500/30 transition-transform active:scale-95"
              >
                {isPlayingRadar ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </button>
              <div className="text-xs">
                <span className="font-semibold text-white">Precipitation Radar Loop</span>
                <span className="ml-2 rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-[#4FC3F7] border border-[#4FC3F7]/30">
                  {radarFrames[radarFrame].label}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setRadarFrame(3);
                setIsPlayingRadar(false);
              }}
              title="Reset to Live"
              className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Live Now</span>
            </button>
          </div>

          {/* Radar steps slider */}
          <div className="flex items-center gap-1.5 pt-1">
            {radarFrames.map((frame, i) => (
              <button
                key={frame.label}
                onClick={() => {
                  setRadarFrame(i);
                  setIsPlayingRadar(false);
                }}
                className={`h-2 flex-1 rounded-full transition-all ${
                  radarFrame === i
                    ? 'bg-[#4FC3F7] shadow-sm shadow-[#4FC3F7]/50'
                    : i < radarFrame
                    ? 'bg-blue-600/60'
                    : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Dynamic Map Legend Footer (Bottom Left) */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-20 hidden rounded-2xl border border-white/10 bg-[#050614]/85 p-3 shadow-xl backdrop-blur-xl sm:block">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
          {activeLayer === 'temperature' && `Temperature Scale (°${unit === 'fahrenheit' ? 'F' : 'C'})`}
          {activeLayer === 'precipitation' && 'Rain Intensity (mm/h)'}
          {activeLayer === 'wind' && 'Wind Vectors & Direction'}
          {activeLayer === 'clouds' && 'Cloud Cover Fraction'}
          {activeLayer === 'pressure' && 'Atmospheric Isobars'}
        </div>

        {activeLayer === 'temperature' && (
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-[10px] text-[#4FC3F7] font-mono">{unit === 'fahrenheit' ? '14°' : '-10°'}</span>
            <div className="h-1.5 w-32 rounded-full bg-gradient-to-r from-[#4FC3F7] via-emerald-400 via-amber-400 to-rose-500" />
            <span className="text-[10px] text-rose-400 font-mono">{unit === 'fahrenheit' ? '104°' : '40°'}</span>
          </div>
        )}

        {activeLayer === 'precipitation' && (
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-[10px] text-emerald-400">Light</span>
            <div className="h-1.5 w-32 rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-600" />
            <span className="text-[10px] text-blue-400">Torrential</span>
          </div>
        )}
      </div>
    </div>
  );
};
