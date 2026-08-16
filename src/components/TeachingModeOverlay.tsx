import React, { useState } from 'react';
import {
  RotateCw,
  Ruler,
  Maximize2,
  Minimize2,
  Camera,
  Eye,
  EyeOff,
  LogOut,
  Share2,
  Check,
  Image as ImageIcon,
  Sliders,
  Sparkles,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Lock
} from 'lucide-react';
import { CameraPreset } from '../types';
import { playClickSound, playExplodeSound, playAssembleSound } from '../utils/audio';

interface TeachingModeOverlayProps {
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
  
  cameraPreset: CameraPreset;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  
  onExitTeachingMode: () => void;
  onOpenExportModal?: () => void;
  
  isStudentReadOnly?: boolean;
  themeMode: 'light' | 'dark';
  onToggleThemeMode?: () => void;
  isMuted?: boolean;
  onToggleMute?: () => void;
}

export const TeachingModeOverlay: React.FC<TeachingModeOverlayProps> = ({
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
  cameraPreset,
  onSelectCameraPreset,
  onExitTeachingMode,
  onOpenExportModal,
  isStudentReadOnly = false,
  themeMode,
  onToggleThemeMode,
  isMuted = false,
  onToggleMute,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleQuickShare = () => {
    playClickSound();
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 sm:p-5 z-20">
      {/* Top Header in Teaching Mode */}
      <div className="flex items-center justify-between w-full">
        {/* Discrete Teaching Mode Badge */}
        <div className="pointer-events-auto flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
            {isStudentReadOnly ? '10-Brick Cube 3D Viewer' : 'Teaching & Presentation View'}
          </span>
          <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
            {isStudentReadOnly ? '(Read-Only Mode)' : '| 10-Brick Cube'}
          </span>
        </div>

        {/* Action Buttons in Header */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-1 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
          {/* Quick Copy Link */}
          <button
            onClick={handleQuickShare}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              copiedLink
                ? 'bg-emerald-600 text-white'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Share this 3D view link"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5 text-indigo-500" />}
            <span className="hidden sm:inline">{copiedLink ? 'Copied!' : 'Share'}</span>
          </button>

          {/* Theme Toggle */}
          {onToggleThemeMode && (
            <button
              onClick={() => {
                playClickSound();
                onToggleThemeMode();
              }}
              title="Toggle Theme"
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {themeMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          )}

          {/* Sound Toggle */}
          {onToggleMute && (
            <button
              onClick={onToggleMute}
              title="Toggle Sound"
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-teal-600" />}
            </button>
          )}

          {/* If teacher opened export modal option */}
          {!isStudentReadOnly && onOpenExportModal && (
            <button
              onClick={() => {
                playClickSound();
                onOpenExportModal();
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition"
              title="Export Image or 3D Model"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}

          {/* Only show Exit Clean View if not locked in student view */}
          {!isStudentReadOnly && (
            <button
              onClick={() => {
                playClickSound();
                onExitTeachingMode();
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 shadow-sm transition"
              title="Exit to Editor Mode"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit View</span>
            </button>
          )}
        </div>
      </div>

      {/* Floating Bottom Toolbar for Presentation */}
      <div className="flex items-center justify-center w-full">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md px-3 py-2 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl max-w-full overflow-x-auto">
          {/* Explode / Assemble */}
          <button
            onClick={() => {
              if (isAllExtracted || explodeProgress > 0) {
                playAssembleSound();
                onAssembleAll();
              } else {
                playExplodeSound();
                onExplodeAll();
              }
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white transition ${
              isAllExtracted || explodeProgress > 0
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isAllExtracted || explodeProgress > 0 ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Assemble</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Explode</span>
              </>
            )}
          </button>

          {/* Spread Slider */}
          <div className="flex items-center gap-2 px-2.5 py-1 bg-slate-100/80 dark:bg-slate-800/80 rounded-xl">
            <span className="text-[10px] font-semibold text-slate-500">Spread</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={explodeProgress}
              onChange={(e) => onExplodeChange(parseFloat(e.target.value))}
              className="w-16 sm:w-24 accent-indigo-600 cursor-pointer h-1.5 bg-slate-300 dark:bg-slate-700 rounded-lg"
            />
            <span className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300 w-6 text-right">
              {Math.round(explodeProgress * 100)}%
            </span>
          </div>

          <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />

          {/* Quick Camera Views */}
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'reference', label: 'Photo' },
                { id: 'isometric', label: 'Iso' },
                { id: 'top', label: 'Top' },
                { id: 'front', label: 'Front' },
                { id: 'right', label: 'Right' },
              ] as { id: CameraPreset; label: string }[]
            ).map((cam) => (
              <button
                key={cam.id}
                onClick={() => {
                  playClickSound();
                  onSelectCameraPreset(cam.id);
                }}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition ${
                  cameraPreset === cam.id
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cam.label}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />

          {/* Dimensions */}
          <button
            onClick={() => {
              playClickSound();
              onToggleDimensions();
            }}
            title="Toggle Dimensions (in inches)"
            className={`p-2 rounded-xl transition ${
              showDimensions
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
          </button>

          {/* Letters */}
          <button
            onClick={() => {
              playClickSound();
              onToggleLetters();
            }}
            title="Toggle Custom Letters"
            className={`p-2 rounded-xl transition ${
              showLetters
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {showLetters ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>

          {/* Auto Rotate */}
          <button
            onClick={() => {
              playClickSound();
              onToggleAutoRotate();
            }}
            title="Auto Rotate 360°"
            className={`p-2 rounded-xl transition ${
              autoRotate
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
