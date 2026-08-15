import React from 'react';
import { LocationData } from '../types';
import { PRESET_LOCATIONS } from '../services/weatherApi';
import {
  MapPin,
  Heart,
  Trash2,
  X,
  ExternalLink,
  Sparkles,
  Plus,
} from 'lucide-react';

interface SavedLocationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  favorites: LocationData[];
  onSelectLocation: (loc: LocationData) => void;
  onRemoveFavorite: (id: number) => void;
  currentLocationId?: number;
}

export const SavedLocationsModal: React.FC<SavedLocationsModalProps> = ({
  isOpen,
  onClose,
  favorites,
  onSelectLocation,
  onRemoveFavorite,
  currentLocationId,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050614]/80 p-4 backdrop-blur-xl">
      <div
        id="saved-locations-modal"
        className="glass-panel relative w-full max-w-lg overflow-hidden bg-[#050614]/95 shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
              <Heart className="h-5 w-5 fill-rose-500" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white tracking-tight">
                Saved Locations
              </h3>
              <p className="text-xs text-white/50 font-light">
                Quick access to your pinned global forecasts
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="max-h-[60vh] overflow-y-auto p-5 space-y-4">
          {favorites.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.04] text-white/40 border border-white/[0.08]">
                <Heart className="h-6 w-6" />
              </div>
              <h4 className="mt-3 font-semibold text-white">No saved locations yet</h4>
              <p className="mt-1 text-xs text-white/50 font-light">
                Click the heart icon in the navigation bar while viewing any city to pin it here.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-white/40">
                Your Pinned Cities ({favorites.length})
              </div>
              {favorites.map((fav) => {
                const isCurrent = currentLocationId === fav.id;
                return (
                  <div
                    key={fav.id}
                    className={`flex items-center justify-between rounded-2xl border p-3 transition-all ${
                      isCurrent
                        ? 'border-[#4FC3F7]/40 bg-blue-500/10 shadow-sm'
                        : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                    }`}
                  >
                    <button
                      onClick={() => {
                        onSelectLocation(fav);
                        onClose();
                      }}
                      className="flex flex-1 items-center gap-3 text-left"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05] text-[#4FC3F7] border border-white/[0.08]">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-white flex items-center gap-2">
                          {fav.name}
                          {isCurrent && (
                            <span className="rounded-full bg-blue-500/20 px-2 py-0.2 text-[10px] font-bold text-[#4FC3F7] border border-[#4FC3F7]/30">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-white/50 font-light">
                          {[fav.admin1, fav.country].filter(Boolean).join(', ')}
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFavorite(fav.id);
                      }}
                      title="Remove from favorites"
                      className="rounded-lg p-2 text-white/40 hover:bg-rose-500/20 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick presets to add */}
          <div className="pt-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/40 mb-2.5">
              Popular Global Metros
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_LOCATIONS.slice(0, 6).map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => {
                    onSelectLocation(preset);
                    onClose();
                  }}
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5 text-left text-xs text-white/80 hover:border-white/20 hover:bg-white/[0.06] transition-all"
                >
                  <div className="font-medium text-white">{preset.name}</div>
                  <span className="text-[10px] text-white/40 font-mono">{preset.country_code}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
