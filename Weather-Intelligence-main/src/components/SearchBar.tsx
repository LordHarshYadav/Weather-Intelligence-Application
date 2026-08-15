import React, { useState, useEffect, useRef } from 'react';
import { LocationData } from '../types';
import { searchLocations, PRESET_LOCATIONS } from '../services/weatherApi';
import { Search, MapPin, X, Loader2, Compass, Sparkles } from 'lucide-react';

interface SearchBarProps {
  onSelectLocation: (location: LocationData) => void;
  currentLocationName?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSelectLocation,
  currentLocationName,
}) => {
  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<LocationData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced search
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await searchLocations(query);
        setResults(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (loc: LocationData) => {
    onSelectLocation(loc);
    setQuery('');
    setIsOpen(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        handleSelect(results[selectedIndex]);
      } else if (results.length > 0) {
        handleSelect(results[0]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full max-w-2xl mx-auto z-30">
      {/* Search Input Box */}
      <div className="relative flex items-center group">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-white/40 group-focus-within:text-[#4FC3F7] transition-colors">
          <Search className="h-4 w-4" />
        </div>
        <input
          id="city-search-input"
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search city, state, or country (e.g. Tokyo, Reykjavik, Paris)..."
          className="w-full bg-white/5 border border-white/10 rounded-full py-3.5 pl-12 pr-12 text-sm text-white placeholder:text-white/30 backdrop-blur-xl focus:outline-none focus:border-[#4FC3F7]/50 focus:ring-2 focus:ring-[#4FC3F7]/20 transition-all shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]"
        />

        <div className="absolute inset-y-0 right-0 flex items-center pr-4 gap-2">
          {isLoading && <Loader2 className="h-4 w-4 animate-spin text-[#4FC3F7]" />}
          {query && !isLoading && (
            <button
              id="clear-search-btn"
              onClick={() => {
                setQuery('');
                setResults([]);
                inputRef.current?.focus();
              }}
              className="rounded-full p-1 text-white/40 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Popular Preset City Quick Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-2 px-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-white/40 flex items-center gap-1.5">
          <Sparkles className="h-3 w-3 text-[#4FC3F7]" /> Popular:
        </span>
        {PRESET_LOCATIONS.slice(0, 6).map((preset) => {
          const isActive = currentLocationName?.toLowerCase() === preset.name.toLowerCase();
          return (
            <button
              key={preset.id}
              onClick={() => onSelectLocation(preset)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                isActive
                  ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30 ring-1 ring-white/20'
                  : 'bg-white/[0.04] text-white/70 border border-white/[0.08] hover:bg-white/10 hover:text-white hover:border-white/20'
              }`}
            >
              {preset.name}
            </button>
          );
        })}
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && (
        <div className="glass-panel absolute left-0 right-0 top-full mt-2 max-h-80 overflow-y-auto bg-[#050614]/95 p-2 shadow-2xl z-50">
          {isLoading && (
            <div className="flex items-center justify-center py-6 text-xs text-white/50 gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-[#4FC3F7]" />
              Searching coordinates &amp; weather records...
            </div>
          )}

          {!isLoading && query.trim().length >= 2 && results.length === 0 && (
            <div className="py-6 text-center text-xs text-white/40">
              No matching cities found for &ldquo;{query}&rdquo;. Try another name.
            </div>
          )}

          {!isLoading && results.length > 0 && (
            <div className="space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white/40">
                Matching Cities
              </div>
              {results.map((loc, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <button
                    key={`${loc.id}-${loc.latitude}-${loc.longitude}`}
                    onClick={() => handleSelect(loc)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs transition-all ${
                      isSelected
                        ? 'bg-blue-500/20 text-white border border-[#4FC3F7]/30'
                        : 'text-white/80 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05] text-[#4FC3F7] border border-white/[0.08]">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-white flex items-center gap-1.5">
                          {loc.name}
                          {loc.country_code && (
                            <span className="rounded-md bg-white/10 px-1.5 py-0.2 text-[10px] font-mono text-white/70">
                              {loc.country_code}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-white/40 font-light">
                          {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                        </div>
                      </div>
                    </div>

                    <div className="text-right text-[10px] text-white/40 font-mono">
                      {loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
