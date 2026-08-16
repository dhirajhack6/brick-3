import React from 'react';
import { COLOR_THEMES } from '../data/themes';
import { LayerColorTheme } from '../types';
import { Palette, Check, Sparkles, RotateCcw } from 'lucide-react';
import { playClickSound } from '../utils/audio';

interface LayerPalettePickerProps {
  currentTheme: LayerColorTheme;
  onSelectTheme: (theme: LayerColorTheme) => void;
  customLayerColors: Record<number, string>;
  onUpdateLayerColor: (layer: number, color: string) => void;
  onResetColors: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const LAYER_INFO = [
  { layer: 5, label: 'Layer 5 (Top Surface: 10.0" – 12.5")', bricks: ['J', 'H', 'E'] },
  { layer: 4, label: 'Layer 4 (Upper: 7.5" – 10.0")', bricks: ['I', 'H', 'E'] },
  { layer: 3, label: 'Layer 3 (Mid: 5.0" – 7.5")', bricks: ['D', 'G', 'A'] },
  { layer: 2, label: 'Layer 2 (Lower: 2.5" – 5.0")', bricks: ['B', 'G', 'A'] },
  { layer: 1, label: 'Layer 1 (Bottom Base: 0.0" – 2.5")', bricks: ['F', 'C'] },
];

export const LayerPalettePicker: React.FC<LayerPalettePickerProps> = ({
  currentTheme,
  onSelectTheme,
  customLayerColors,
  onUpdateLayerColor,
  onResetColors,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="layer-palette-modal"
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 dark:bg-indigo-400/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Layer Color Customization
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize individual layer colors or choose a designer palette
              </p>
            </div>
          </div>
          <button
            id="close-palette-modal-btn"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Preset Theme Selector */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 block flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Preset Color Themes
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COLOR_THEMES.map((theme) => {
                const isSelected = currentTheme.id === theme.id;
                return (
                  <button
                    key={theme.id}
                    id={`theme-btn-${theme.id}`}
                    onClick={() => {
                      playClickSound();
                      onSelectTheme(theme);
                    }}
                    className={`p-3 rounded-xl border text-left transition relative flex flex-col gap-2 ${
                      isSelected
                        ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30 ring-1 ring-indigo-600'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {theme.name}
                      </span>
                      {isSelected && (
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>

                    {/* Layer color swatches */}
                    <div className="flex items-center gap-1.5 w-full">
                      {[1, 2, 3, 4, 5].map((layerNum) => (
                        <div
                          key={layerNum}
                          className="h-3.5 flex-1 rounded-sm shadow-inner border border-black/10"
                          style={{
                            backgroundColor:
                              theme.layerColors[layerNum as 1 | 2 | 3 | 4 | 5],
                          }}
                          title={`Layer ${layerNum}`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Per-Layer Color Pickers */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Custom Colors Per Layer (1 to 5)
              </label>
              <button
                id="reset-layer-colors-btn"
                onClick={() => {
                  playClickSound();
                  onResetColors();
                }}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset to Theme
              </button>
            </div>

            <div className="space-y-3">
              {LAYER_INFO.map(({ layer, label, bricks }) => {
                const currentColor =
                  customLayerColors[layer] ||
                  currentTheme.layerColors[layer as 1 | 2 | 3 | 4 | 5];

                return (
                  <div
                    key={layer}
                    id={`layer-color-row-${layer}`}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg shadow-sm border border-black/15 flex items-center justify-center font-bold text-white text-xs drop-shadow"
                        style={{ backgroundColor: currentColor }}
                      >
                        L{layer}
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900 dark:text-white">
                          {label}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Contains Bricks: {bricks.join(', ')}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        id={`color-picker-layer-${layer}`}
                        value={currentColor}
                        onChange={(e) => onUpdateLayerColor(layer, e.target.value)}
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                      />
                      <input
                        type="text"
                        value={currentColor.toUpperCase()}
                        onChange={(e) => onUpdateLayerColor(layer, e.target.value)}
                        className="w-20 px-2 py-1 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-center uppercase"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-slate-50/50 dark:bg-slate-800/50">
          <button
            id="done-palette-btn"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition shadow-sm"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
