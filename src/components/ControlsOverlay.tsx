import React from 'react';
import { CameraPreset, LayerColorTheme } from '../types';
import {
  RotateCw,
  Ruler,
  Volume2,
  VolumeX,
  Palette,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Camera,
  Sun,
  Moon,
  Box,
  Layers,
  HelpCircle,
  Eye,
  EyeOff,
  Sliders,
  Share2,
  MonitorPlay,
  Download
} from 'lucide-react';
import { playClickSound, playExplodeSound, playAssembleSound } from '../utils/audio';

interface ControlsOverlayProps {
  explodeProgress: number;
  onExplodeChange: (val: number) => void;
  onExplodeAll: () => void;
  onAssembleAll: () => void;
  isAllExtracted: boolean;
  
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  
  showDimensions: boolean;
  onToggleDimensions: () => void;
  
  showLetters: boolean;
  onToggleLetters: () => void;
  
  isMuted: boolean;
  onToggleMute: () => void;
  
  cameraPreset: CameraPreset;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  
  currentTheme: LayerColorTheme;
  onOpenPaletteModal: () => void;
  
  onOpenManualEditor: () => void;
  onOpenExportModal: () => void;
  onEnterTeachingMode: () => void;
  
  themeMode: 'light' | 'dark';
  onToggleThemeMode: () => void;
  
  isPlayingSequence: boolean;
  onTogglePlaySequence: () => void;
}

export const ControlsOverlay: React.FC<ControlsOverlayProps> = ({
  explodeProgress,
  onExplodeChange,
  onExplodeAll,
  onAssembleAll,
  isAllExtracted,
  autoRotate,
  onToggleAutoRotate,
  showDimensions,
  onToggleDimensions,
  showLetters,
  onToggleLetters,
  isMuted,
  onToggleMute,
  cameraPreset,
  onSelectCameraPreset,
  currentTheme,
  onOpenPaletteModal,
  onOpenManualEditor,
  onOpenExportModal,
  onEnterTeachingMode,
  themeMode,
  onToggleThemeMode,
  isPlayingSequence,
  onTogglePlaySequence,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 sm:p-5 z-20">
      {/* Top Header Bar - Minimal & Clean */}
      <header className="flex items-center justify-between gap-3 w-full">
        {/* Minimal Title Badge + CTAs */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl border border-slate-200/60 dark:border-slate-800/60 px-3.5 py-2 shadow-sm flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white font-bold text-xs">
              3D
            </div>
            <div>
              <h1 className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                3D Brick Model (10 Bricks)
              </h1>
            </div>
          </div>

          {/* Prominent Share / Export Pure Design CTA */}
          <button
            id="open-export-share-btn"
            onClick={() => {
              playClickSound();
              onOpenExportModal();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition transform hover:scale-[1.02] active:scale-[0.98]"
            title="Export or Share Pure Design (Teaching Mode / GLB / 4K Image)"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Export / Share Design</span>
          </button>

          {/* Clean Teaching View CTA */}
          <button
            id="open-teaching-view-btn"
            onClick={() => {
              playClickSound();
              onEnterTeachingMode();
            }}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-800/70 font-bold text-xs shadow-sm transition"
            title="Switch to Clean Teaching & Presentation View"
          >
            <MonitorPlay className="w-3.5 h-3.5 text-teal-600" />
            <span>Teaching View</span>
          </button>

          {/* Manual Customize Button */}
          <button
            id="open-manual-edit-btn"
            onClick={() => {
              playClickSound();
              onOpenManualEditor();
            }}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-800/70 font-bold text-xs shadow-sm transition"
            title="Manual Edit / Customize Design"
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-600" />
            <span>Manual Edit</span>
          </button>
        </div>

        {/* Minimal Floating Quick Actions */}
        <div className="pointer-events-auto flex items-center gap-1 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl border border-slate-200/60 dark:border-slate-800/60 p-1 shadow-sm">
          {/* Quick Export icon */}
          <button
            id="header-export-quick-btn"
            onClick={() => {
              playClickSound();
              onOpenExportModal();
            }}
            title="Export Pure Design (4K Image / 3D Model)"
            className="p-2 rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition font-bold"
          >
            <Share2 className="w-4 h-4" />
          </button>

          {/* Manual Customize Icon button */}
          <button
            id="header-manual-customizer-btn"
            onClick={() => {
              playClickSound();
              onOpenManualEditor();
            }}
            title="Manual Design Customizer"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <Sliders className="w-4 h-4" />
          </button>

          {/* Layer Palette Picker */}
          <button
            id="open-layer-palette-btn"
            onClick={() => {
              playClickSound();
              onOpenPaletteModal();
            }}
            title="Colors & Themes"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <Palette className="w-4 h-4" />
          </button>

          {/* Dimension Rulers Toggle */}
          <button
            id="toggle-dimension-ruler-btn"
            onClick={() => {
              playClickSound();
              onToggleDimensions();
            }}
            title="Toggle Dimensions"
            className={`p-2 rounded-xl transition ${
              showDimensions
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Ruler className="w-4 h-4" />
          </button>

          {/* Letter Deboss Labels Toggle */}
          <button
            id="toggle-letters-btn"
            onClick={() => {
              playClickSound();
              onToggleLetters();
            }}
            title="Toggle Letter Labels"
            className={`p-2 rounded-xl transition ${
              showLetters
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {showLetters ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>

          {/* Auto Rotate Toggle */}
          <button
            id="toggle-auto-rotate-btn"
            onClick={() => {
              playClickSound();
              onToggleAutoRotate();
            }}
            title="Auto Rotate"
            className={`p-2 rounded-xl transition ${
              autoRotate
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <RotateCw className={`w-4 h-4 ${autoRotate ? 'animate-spin' : ''}`} />
          </button>

          {/* Mute/Sound Toggle */}
          <button
            id="toggle-mute-audio-btn"
            onClick={() => {
              playClickSound();
              onToggleMute();
            }}
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Light / Dark Mode Toggle */}
          <button
            id="toggle-theme-mode-btn"
            onClick={() => {
              playClickSound();
              onToggleThemeMode();
            }}
            title="Toggle Theme"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Floating Camera Presets Bar (Left Side) */}
      <div className="pointer-events-auto hidden md:flex flex-col gap-1.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-2 shadow-lg w-max my-auto">
        <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 px-2 py-1 flex items-center gap-1">
          <Camera className="w-3 h-3" />
          Views
        </span>
        {(
          [
            { id: 'reference', label: 'Photo View' },
            { id: 'isometric', label: 'Isometric' },
            { id: 'top', label: 'Top' },
            { id: 'front', label: 'Front' },
            { id: 'right', label: 'Right' },
          ] as { id: CameraPreset; label: string }[]
        ).map((cam) => (
          <button
            key={cam.id}
            id={`camera-view-${cam.id}`}
            onClick={() => {
              playClickSound();
              onSelectCameraPreset(cam.id);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold text-left transition ${
              cameraPreset === cam.id
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {cam.label}
          </button>
        ))}
      </div>

      {/* Main Bottom Control Bar - Clean Floating Controls */}
      <div className="flex items-center gap-3 w-full justify-center">
        {/* Explode & Sequence Controls Box */}
        <div className="pointer-events-auto bg-white/85 dark:bg-slate-900/85 backdrop-blur-md rounded-2xl border border-slate-200/60 dark:border-slate-800/60 p-2 shadow-lg flex items-center gap-3">
          {/* Explode / Assemble Toggle */}
          <button
            id="explode-assemble-all-btn"
            onClick={() => {
              if (isAllExtracted || explodeProgress > 0) {
                playAssembleSound();
                onAssembleAll();
              } else {
                playExplodeSound();
                onExplodeAll();
              }
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white transition shadow-sm ${
              isAllExtracted || explodeProgress > 0
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isAllExtracted || explodeProgress > 0 ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                Assemble
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                Explode
              </>
            )}
          </button>

          {/* Explode Distance Range Slider */}
          <div className="flex items-center gap-2 px-2 py-1 bg-slate-100/70 dark:bg-slate-800/70 rounded-xl">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Spread
            </span>
            <input
              type="range"
              id="explode-distance-slider"
              min="0"
              max="1"
              step="0.01"
              value={explodeProgress}
              onChange={(e) => onExplodeChange(parseFloat(e.target.value))}
              className="w-24 sm:w-32 accent-indigo-600 cursor-pointer h-1.5 bg-slate-300 dark:bg-slate-700 rounded-lg"
            />
            <span className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300 w-7 text-right">
              {Math.round(explodeProgress * 100)}%
            </span>
          </div>

          {/* Auto Sequence Play */}
          <button
            id="play-sequence-btn"
            onClick={() => {
              playClickSound();
              onTogglePlaySequence();
            }}
            title="Auto Animation Sequence"
            className={`p-2 rounded-xl transition ${
              isPlayingSequence
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {isPlayingSequence ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
