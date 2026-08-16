import React, { useState, useEffect } from 'react';
import { BRICKS_DATA } from '../data/brickData';
import { BrickCustomization, BrickData, GlobalCustomization, LayerColorTheme } from '../types';
import {
  X,
  Sliders,
  RotateCcw,
  Eye,
  EyeOff,
  Sparkles,
  Layers,
  Box,
  Copy,
  Check,
  Download,
  Upload,
  Move,
  Maximize,
  Palette,
  FileCode,
  Compass,
  Type,
  RotateCw,
  AlignCenter,
  Share2
} from 'lucide-react';
import { playClickSound } from '../utils/audio';

interface ManualDesignEditorProps {
  isOpen: boolean;
  onClose: () => void;
  brickCustomizations: Record<string, BrickCustomization>;
  onUpdateBrickCustomization: (brickId: string, custom: Partial<BrickCustomization>) => void;
  onResetBrickCustomization: (brickId: string) => void;
  onResetAllCustomizations: () => void;
  globalCustomization: GlobalCustomization;
  onUpdateGlobalCustomization: (custom: Partial<GlobalCustomization>) => void;
  currentTheme: LayerColorTheme;
  getBrickColor: (brick: BrickData) => string;
  selectedBrickId: string | null;
  onSelectBrick: (brick: BrickData | null) => void;
  onOpenExportModal?: () => void;
}

const PRESET_SWATCHES = [
  { name: 'Red Accent', color: '#DC2626' },
  { name: 'Amber Sand', color: '#F59E0B' },
  { name: 'Emerald', color: '#059669' },
  { name: 'Deep Teal', color: '#0D9488' },
  { name: 'Petroleum Navy', color: '#1E3A8A' },
  { name: 'Indigo Slate', color: '#4F46E5' },
  { name: 'Rosewood', color: '#E11D48' },
  { name: 'Terracotta', color: '#EA580C' },
  { name: 'Charcoal', color: '#334155' },
  { name: 'Warm Cream', color: '#D97706' },
];

export const ManualDesignEditor: React.FC<ManualDesignEditorProps> = ({
  isOpen,
  onClose,
  brickCustomizations,
  onUpdateBrickCustomization,
  onResetBrickCustomization,
  onResetAllCustomizations,
  globalCustomization,
  onUpdateGlobalCustomization,
  getBrickColor,
  selectedBrickId,
  onSelectBrick,
  onOpenExportModal,
}) => {
  const [activeTab, setActiveTab] = useState<'brick' | 'global' | 'presets'>('brick');
  const [activeBrickId, setActiveBrickId] = useState<string>(selectedBrickId || BRICKS_DATA[0].id);
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedBrickId) {
      setActiveBrickId(selectedBrickId);
    }
  }, [selectedBrickId]);

  if (!isOpen) return null;

  const currentBrick = BRICKS_DATA.find((b) => b.id === activeBrickId) || BRICKS_DATA[0];
  const custom = brickCustomizations[activeBrickId] || {};
  const effectiveColor = custom.color || getBrickColor(currentBrick);
  const effectiveLetter = custom.letter !== undefined ? custom.letter : currentBrick.letter;
  const effectiveLetterFace = custom.letterFace || currentBrick.letterFace;
  const effectiveLetterRotation = custom.letterRotation !== undefined ? custom.letterRotation : (currentBrick.letterRotation || 0);
  const effectiveLetterScale = custom.letterScale !== undefined ? custom.letterScale : (currentBrick.letterScale || 1.0);
  const effectiveLetterColor = custom.letterColor || currentBrick.letterColor || '#000000';
  const offsetU = custom.letterOffset?.[0] ?? (currentBrick.letterOffset?.[0] ?? 0.5);
  const offsetV = custom.letterOffset?.[1] ?? (currentBrick.letterOffset?.[1] ?? 0.5);

  const posX = custom.positionOffset?.[0] ?? 0;
  const posY = custom.positionOffset?.[1] ?? 0;
  const posZ = custom.positionOffset?.[2] ?? 0;

  const sizeW = custom.sizeOverride?.[0] ?? currentBrick.size[0];
  const sizeH = custom.sizeOverride?.[1] ?? currentBrick.size[1];
  const sizeD = custom.sizeOverride?.[2] ?? currentBrick.size[2];

  const slideDist = custom.slideDistance ?? currentBrick.slideDistance;
  const isHidden = !!custom.hidden;
  const isWireframe = !!custom.wireframe;
  const opacity = custom.opacity ?? 1.0;

  const handleCopyConfig = () => {
    const config = {
      brickCustomizations,
      globalCustomization,
    };
    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  const handleLoadJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (parsed.brickCustomizations) {
        Object.entries(parsed.brickCustomizations).forEach(([bId, val]) => {
          onUpdateBrickCustomization(bId, val as Partial<BrickCustomization>);
        });
      }
      if (parsed.globalCustomization) {
        onUpdateGlobalCustomization(parsed.globalCustomization);
      }
      setJsonError(null);
      alert('Custom configuration loaded successfully!');
    } catch (e: any) {
      setJsonError(e.message || 'Invalid JSON format');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="manual-design-customizer-modal"
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-100"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-2">
                Manual Design Customizer
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  Full 3D Control
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize colors, dimensions, labels, positions, and materials per brick
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenExportModal && (
              <button
                id="manual-editor-share-btn"
                onClick={() => {
                  playClickSound();
                  onClose();
                  onOpenExportModal();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition"
                title="Share or Export this customized design"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Design Link</span>
              </button>
            )}
            <button
              id="close-manual-customizer-btn"
              onClick={() => {
                playClickSound();
                onClose();
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 bg-slate-100/60 dark:bg-slate-950/40">
          <button
            id="tab-brick-customizer"
            onClick={() => {
              playClickSound();
              setActiveTab('brick');
            }}
            className={`flex items-center gap-2 py-3 px-4 text-xs sm:text-sm font-semibold border-b-2 transition ${
              activeTab === 'brick'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white/70 dark:bg-slate-900/70'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Box className="w-4 h-4" />
            Individual Brick Editor
          </button>

          <button
            id="tab-global-customizer"
            onClick={() => {
              playClickSound();
              setActiveTab('global');
            }}
            className={`flex items-center gap-2 py-3 px-4 text-xs sm:text-sm font-semibold border-b-2 transition ${
              activeTab === 'global'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white/70 dark:bg-slate-900/70'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Material & Global Styling
          </button>

          <button
            id="tab-presets-customizer"
            onClick={() => {
              playClickSound();
              setActiveTab('presets');
            }}
            className={`flex items-center gap-2 py-3 px-4 text-xs sm:text-sm font-semibold border-b-2 transition ${
              activeTab === 'presets'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white/70 dark:bg-slate-900/70'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <FileCode className="w-4 h-4" />
            Import / Export JSON
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'brick' && (
            <div className="space-y-6">
              {/* Brick Selection Strip */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Select Brick to Edit:
                </label>
                <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                  {BRICKS_DATA.map((brick) => {
                    const bCustom = brickCustomizations[brick.id] || {};
                    const bColor = bCustom.color || getBrickColor(brick);
                    const bLetter = bCustom.letter !== undefined ? bCustom.letter : brick.letter;
                    const isSelected = activeBrickId === brick.id;

                    return (
                      <button
                        key={brick.id}
                        id={`select-brick-tab-${brick.id}`}
                        onClick={() => {
                          playClickSound();
                          setActiveBrickId(brick.id);
                          onSelectBrick(brick);
                        }}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border transition relative ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm ring-2 ring-indigo-500/20'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div
                          className="w-7 h-7 rounded-lg shadow-sm flex items-center justify-center text-xs font-black text-white mb-1 border border-black/10"
                          style={{ backgroundColor: bColor }}
                        >
                          {bLetter || '•'}
                        </div>
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200">
                          {brick.letter}
                        </span>
                        <span className="text-[9px] text-slate-400">
                          L{brick.layer}
                        </span>
                        {bCustom.hidden && (
                          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" title="Hidden" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Brick Overview Card */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl shadow-md flex items-center justify-center font-black text-white text-xl border border-black/20"
                    style={{ backgroundColor: effectiveColor }}
                  >
                    {effectiveLetter || '•'}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                      {currentBrick.name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      Dimensions: {sizeW}″ W × {sizeH}″ H × {sizeD}″ D • Layer {currentBrick.layer}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Visibility toggle */}
                  <button
                    id="toggle-brick-visibility-btn"
                    onClick={() => {
                      playClickSound();
                      onUpdateBrickCustomization(currentBrick.id, { hidden: !isHidden });
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition border ${
                      isHidden
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border-rose-200 dark:border-rose-900'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {isHidden ? 'Hidden' : 'Visible'}
                  </button>

                  {/* Wireframe toggle */}
                  <button
                    id="toggle-brick-wireframe-btn"
                    onClick={() => {
                      playClickSound();
                      onUpdateBrickCustomization(currentBrick.id, { wireframe: !isWireframe });
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition border ${
                      isWireframe
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 border-indigo-300 dark:border-indigo-800'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    {isWireframe ? 'Wireframe ON' : 'Solid'}
                  </button>

                  {/* Reset Brick */}
                  <button
                    id="reset-single-brick-btn"
                    onClick={() => {
                      playClickSound();
                      onResetBrickCustomization(currentBrick.id);
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Brick
                  </button>
                </div>
              </div>

              {/* Grid of Customization Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Color & Appearance */}
                <div className="space-y-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <Palette className="w-4 h-4 text-indigo-600" />
                    <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Color & Finish
                    </h5>
                  </div>

                  {/* Color Picker + Hex Input */}
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <input
                        type="color"
                        id="brick-color-picker"
                        value={effectiveColor}
                        onChange={(e) => onUpdateBrickCustomization(currentBrick.id, { color: e.target.value })}
                        className="w-11 h-11 rounded-xl cursor-pointer border border-slate-300 dark:border-slate-700 p-0.5 bg-transparent"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">
                        Hex Color Code:
                      </label>
                      <input
                        type="text"
                        value={effectiveColor}
                        onChange={(e) => onUpdateBrickCustomization(currentBrick.id, { color: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Preset Quick Swatches */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                      Curated Swatches:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_SWATCHES.map((swatch) => (
                        <button
                          key={swatch.name}
                          onClick={() => {
                            playClickSound();
                            onUpdateBrickCustomization(currentBrick.id, { color: swatch.color });
                          }}
                          className={`w-6 h-6 rounded-lg border transition ${
                            effectiveColor.toLowerCase() === swatch.color.toLowerCase()
                              ? 'scale-110 ring-2 ring-indigo-500 border-white'
                              : 'border-black/10 hover:scale-105'
                          }`}
                          style={{ backgroundColor: swatch.color }}
                          title={swatch.name}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Opacity Slider */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Opacity / Transparency</span>
                      <span className="font-mono font-bold text-indigo-600">{Math.round(opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.05"
                      value={opacity}
                      onChange={(e) => onUpdateBrickCustomization(currentBrick.id, { opacity: parseFloat(e.target.value) })}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>
                </div>

                {/* 2. Debossed Letter & Text Direction Customizer */}
                <div className="space-y-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <Type className="w-4 h-4 text-indigo-600" />
                      <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Brick Name & Lettering (Any Direction)
                      </h5>
                    </div>
                    <button
                      onClick={() =>
                        onUpdateBrickCustomization(currentBrick.id, {
                          letter: currentBrick.letter,
                          letterFace: currentBrick.letterFace,
                          letterRotation: 0,
                          letterScale: 1.0,
                          letterOffset: currentBrick.letterOffset || [0.5, 0.5],
                          letterColor: '#000000',
                        })
                      }
                      className="text-[10px] font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      Reset Text
                    </button>
                  </div>

                  {/* 2A. Text / Name Input */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                      Debossed Text / Name / Letter:
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        maxLength={12}
                        value={effectiveLetter}
                        onChange={(e) => onUpdateBrickCustomization(currentBrick.id, { letter: e.target.value })}
                        placeholder="e.g. A, B, TOP, BASE 1, FRONT"
                        className="flex-1 px-3 py-2 rounded-xl text-sm font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                      {effectiveLetter && (
                        <button
                          onClick={() => onUpdateBrickCustomization(currentBrick.id, { letter: '' })}
                          className="px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-rose-500 transition"
                          title="Clear Text"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    {/* Quick Character Shortcuts */}
                    <div className="flex flex-wrap items-center gap-1 mt-2">
                      <span className="text-[10px] text-slate-400 mr-1 font-semibold">Quick:</span>
                      {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', '1', '2', '3', '4'].map((char) => (
                        <button
                          key={char}
                          onClick={() => {
                            playClickSound();
                            onUpdateBrickCustomization(currentBrick.id, { letter: char });
                          }}
                          className={`w-6 h-6 rounded-lg text-xs font-bold transition border ${
                            effectiveLetter === char
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {char}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2B. Face Direction (6 Surfaces) */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                      1. Target Face / Surface (Direction):
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: '+Y', label: 'Top (+Y)' },
                          { id: '-Y', label: 'Bottom (-Y)' },
                          { id: '+X', label: 'Right (+X)' },
                          { id: '-X', label: 'Left (-X)' },
                          { id: '+Z', label: 'Front (+Z)' },
                          { id: '-Z', label: 'Back (-Z)' },
                        ] as const
                      ).map((face) => (
                        <button
                          key={face.id}
                          onClick={() => {
                            playClickSound();
                            onUpdateBrickCustomization(currentBrick.id, { letterFace: face.id });
                          }}
                          className={`py-1.5 px-2 rounded-xl text-xs font-semibold transition text-center border ${
                            effectiveLetterFace === face.id
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {face.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2C. Text Rotation / Orientation in Any Direction */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <RotateCw className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                          2. Text Angle & Rotation (Any Direction)
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-lg border border-indigo-200 dark:border-indigo-800">
                        {Math.round(effectiveLetterRotation)}°
                      </span>
                    </div>

                    {/* Quick Rotation Buttons */}
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { deg: 0, label: '0° Horizontal' },
                        { deg: 90, label: '90° Down' },
                        { deg: 180, label: '180° Invert' },
                        { deg: 270, label: '270° Up' },
                      ].map((rot) => (
                        <button
                          key={rot.deg}
                          onClick={() => {
                            playClickSound();
                            onUpdateBrickCustomization(currentBrick.id, { letterRotation: rot.deg });
                          }}
                          className={`py-1.5 px-1 rounded-xl text-[11px] font-semibold transition text-center border ${
                            Math.round(effectiveLetterRotation) === rot.deg
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {rot.label}
                        </button>
                      ))}
                    </div>

                    {/* Continuous Angle Slider */}
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-1">
                        <span>Free 360° Rotation Angle:</span>
                        <span>0° — 360°</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="360"
                        step="5"
                        value={effectiveLetterRotation}
                        onChange={(e) =>
                          onUpdateBrickCustomization(currentBrick.id, { letterRotation: parseFloat(e.target.value) })
                        }
                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>
                  </div>

                  {/* 2D. Position on Face (U / V Placement Nudge) */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <AlignCenter className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                          3. Position on Face (Placement Nudge)
                        </span>
                      </div>
                      <button
                        onClick={() =>
                          onUpdateBrickCustomization(currentBrick.id, {
                            letterOffset: [0.5, 0.5],
                          })
                        }
                        className="text-[10px] font-semibold text-indigo-600 hover:underline"
                      >
                        Center (50%, 50%)
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Horizontal U */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="text-slate-600 dark:text-slate-400">Horizontal (Left ↔ Right)</span>
                          <span className="font-mono text-indigo-600 font-bold">{Math.round(offsetU * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="0.9"
                          step="0.02"
                          value={offsetU}
                          onChange={(e) =>
                            onUpdateBrickCustomization(currentBrick.id, {
                              letterOffset: [parseFloat(e.target.value), offsetV],
                            })
                          }
                          className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                      </div>

                      {/* Vertical V */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="text-slate-600 dark:text-slate-400">Vertical (Top ↕ Bottom)</span>
                          <span className="font-mono text-indigo-600 font-bold">{Math.round(offsetV * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="0.9"
                          step="0.02"
                          value={offsetV}
                          onChange={(e) =>
                            onUpdateBrickCustomization(currentBrick.id, {
                              letterOffset: [offsetU, parseFloat(e.target.value)],
                            })
                          }
                          className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 2E. Text Size & Text Color */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {/* Scale */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-semibold text-slate-600 dark:text-slate-400">Text Size Scale</span>
                        <span className="font-mono font-bold text-indigo-600">
                          {Math.round(effectiveLetterScale * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="2.0"
                        step="0.1"
                        value={effectiveLetterScale}
                        onChange={(e) =>
                          onUpdateBrickCustomization(currentBrick.id, {
                            letterScale: parseFloat(e.target.value),
                          })
                        }
                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>

                    {/* Text Color */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-semibold text-slate-600 dark:text-slate-400">Text Color</span>
                        <span className="font-mono text-xs text-slate-500">{effectiveLetterColor}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={effectiveLetterColor}
                          onChange={(e) =>
                            onUpdateBrickCustomization(currentBrick.id, { letterColor: e.target.value })
                          }
                          className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 p-0.5 bg-transparent"
                        />
                        <div className="flex gap-1">
                          {[
                            { name: 'Dark', color: '#000000' },
                            { name: 'Light', color: '#FFFFFF' },
                            { name: 'Amber', color: '#F59E0B' },
                            { name: 'Navy', color: '#1E3A8A' },
                          ].map((sc) => (
                            <button
                              key={sc.name}
                              onClick={() =>
                                onUpdateBrickCustomization(currentBrick.id, { letterColor: sc.color })
                              }
                              className={`w-6 h-6 rounded-md border ${
                                effectiveLetterColor.toLowerCase() === sc.color.toLowerCase()
                                  ? 'ring-2 ring-indigo-500 border-white'
                                  : 'border-black/20'
                              }`}
                              style={{ backgroundColor: sc.color }}
                              title={sc.name}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. 3D Position Offsets / Nudge (Inches) */}
                <div className="space-y-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <Move className="w-4 h-4 text-teal-600" />
                      <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        3D Position Offsets (Inches)
                      </h5>
                    </div>
                    <button
                      onClick={() => onUpdateBrickCustomization(currentBrick.id, { positionOffset: [0, 0, 0] })}
                      className="text-[10px] font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      Reset (0,0,0)
                    </button>
                  </div>

                  {/* X Offset */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">X Offset (Left ↔ Right)</span>
                      <span className="font-mono font-bold text-teal-600">{posX.toFixed(2)}″</span>
                    </div>
                    <input
                      type="range"
                      min="-5"
                      max="5"
                      step="0.25"
                      value={posX}
                      onChange={(e) =>
                        onUpdateBrickCustomization(currentBrick.id, {
                          positionOffset: [parseFloat(e.target.value), posY, posZ],
                        })
                      }
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
                    />
                  </div>

                  {/* Y Offset */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Y Offset (Down ↕ Up)</span>
                      <span className="font-mono font-bold text-teal-600">{posY.toFixed(2)}″</span>
                    </div>
                    <input
                      type="range"
                      min="-5"
                      max="5"
                      step="0.25"
                      value={posY}
                      onChange={(e) =>
                        onUpdateBrickCustomization(currentBrick.id, {
                          positionOffset: [posX, parseFloat(e.target.value), posZ],
                        })
                      }
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
                    />
                  </div>

                  {/* Z Offset */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Z Offset (Back ↔ Front)</span>
                      <span className="font-mono font-bold text-teal-600">{posZ.toFixed(2)}″</span>
                    </div>
                    <input
                      type="range"
                      min="-5"
                      max="5"
                      step="0.25"
                      value={posZ}
                      onChange={(e) =>
                        onUpdateBrickCustomization(currentBrick.id, {
                          positionOffset: [posX, posY, parseFloat(e.target.value)],
                        })
                      }
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
                    />
                  </div>
                </div>

                {/* 4. Dimensions & Sizing (Inches) */}
                <div className="space-y-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <Maximize className="w-4 h-4 text-amber-600" />
                      <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Dimensions Sizing (Inches)
                      </h5>
                    </div>
                    <button
                      onClick={() => onUpdateBrickCustomization(currentBrick.id, { sizeOverride: undefined })}
                      className="text-[10px] font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      Reset Sizing
                    </button>
                  </div>

                  {/* Width X */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Width (X)</span>
                      <span className="font-mono font-bold text-amber-600">{sizeW.toFixed(1)}″</span>
                    </div>
                    <input
                      type="range"
                      min="1.0"
                      max="12.0"
                      step="0.5"
                      value={sizeW}
                      onChange={(e) =>
                        onUpdateBrickCustomization(currentBrick.id, {
                          sizeOverride: [parseFloat(e.target.value), sizeH, sizeD],
                        })
                      }
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-600"
                    />
                  </div>

                  {/* Height Y */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Height (Y)</span>
                      <span className="font-mono font-bold text-amber-600">{sizeH.toFixed(1)}″</span>
                    </div>
                    <input
                      type="range"
                      min="1.0"
                      max="10.0"
                      step="0.5"
                      value={sizeH}
                      onChange={(e) =>
                        onUpdateBrickCustomization(currentBrick.id, {
                          sizeOverride: [sizeW, parseFloat(e.target.value), sizeD],
                        })
                      }
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-600"
                    />
                  </div>

                  {/* Depth Z */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Depth (Z)</span>
                      <span className="font-mono font-bold text-amber-600">{sizeD.toFixed(1)}″</span>
                    </div>
                    <input
                      type="range"
                      min="1.0"
                      max="12.0"
                      step="0.5"
                      value={sizeD}
                      onChange={(e) =>
                        onUpdateBrickCustomization(currentBrick.id, {
                          sizeOverride: [sizeW, sizeH, parseFloat(e.target.value)],
                        })
                      }
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'global' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Surface Material Shading */}
                <div className="space-y-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Surface Finish & Material
                    </h5>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Surface Roughness</span>
                      <span className="font-mono font-bold text-indigo-600">
                        {Math.round(globalCustomization.roughness * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={globalCustomization.roughness}
                      onChange={(e) => onUpdateGlobalCustomization({ roughness: parseFloat(e.target.value) })}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                      <span>Glossy (0%)</span>
                      <span>Satin (40%)</span>
                      <span>Matte (100%)</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Surface Metalness</span>
                      <span className="font-mono font-bold text-indigo-600">
                        {Math.round(globalCustomization.metalness * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={globalCustomization.metalness}
                      onChange={(e) => onUpdateGlobalCustomization({ metalness: parseFloat(e.target.value) })}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                      <span>Non-Metallic</span>
                      <span>Subtle Luster</span>
                      <span>Metallic</span>
                    </div>
                  </div>
                </div>

                {/* Edge Seams & Engraving */}
                <div className="space-y-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Architectural Seams & Engraving
                    </h5>
                  </div>

                  {/* Outline toggle */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-xs text-slate-700 dark:text-slate-300 block">
                        Architectural Edge Seams
                      </span>
                      <span className="text-[11px] text-slate-400">Render clean CAD outline seams on edges</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={globalCustomization.edgeOutline}
                      onChange={(e) => onUpdateGlobalCustomization({ edgeOutline: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                  </div>

                  {/* Outline Opacity */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Outline Line Opacity</span>
                      <span className="font-mono font-bold text-indigo-600">
                        {Math.round(globalCustomization.edgeOutlineOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.05"
                      max="0.8"
                      step="0.05"
                      value={globalCustomization.edgeOutlineOpacity}
                      onChange={(e) => onUpdateGlobalCustomization({ edgeOutlineOpacity: parseFloat(e.target.value) })}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>

                  {/* Engraving Text Color */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                      Debossed Letter Engraving Color:
                    </label>
                    <div className="flex gap-2">
                      {[
                        { name: 'Solid Black', color: '#000000' },
                        { name: 'Crisp White', color: '#FFFFFF' },
                        { name: 'Dark Navy', color: '#0F172A' },
                        { name: 'Graphite', color: '#334155' },
                      ].map((item) => (
                        <button
                          key={item.color}
                          onClick={() => {
                            playClickSound();
                            onUpdateGlobalCustomization({ textColor: item.color });
                          }}
                          className={`flex-1 py-1.5 rounded-xl text-xs font-semibold border transition ${
                            globalCustomization.textColor.toLowerCase() === item.color.toLowerCase()
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Master Reset Box */}
              <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 flex items-center justify-between">
                <div>
                  <h5 className="font-bold text-xs text-rose-800 dark:text-rose-300">
                    Master Reset Customizations
                  </h5>
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    Revert all 9 bricks and materials to standard blueprint geometry
                  </p>
                </div>
                <button
                  id="master-reset-all-btn"
                  onClick={() => {
                    playClickSound();
                    if (confirm('Reset all brick positions, sizes, and customizations?')) {
                      onResetAllCustomizations();
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-sm transition"
                >
                  Reset Everything
                </button>
              </div>
            </div>
          )}

          {activeTab === 'presets' && (
            <div className="space-y-6">
              {/* Copy / Export */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <Copy className="w-4 h-4 text-indigo-600" />
                    <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Export Current Design as JSON
                    </h5>
                  </div>
                  <button
                    id="copy-json-config-btn"
                    onClick={handleCopyConfig}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
                  >
                    {copiedNotification ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedNotification ? 'Copied to Clipboard!' : 'Copy JSON Config'}
                  </button>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  You can copy your full design configuration (including brick positions, sizes, colors, and material settings) to share or store.
                </p>
              </div>

              {/* Paste / Load JSON */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <Upload className="w-4 h-4 text-indigo-600" />
                  <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Import / Load JSON Configuration
                  </h5>
                </div>
                <textarea
                  rows={4}
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  placeholder="Paste configuration JSON here..."
                  className="w-full p-3 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
                {jsonError && (
                  <p className="text-xs text-rose-600 font-semibold">{jsonError}</p>
                )}
                <div className="flex justify-end">
                  <button
                    id="load-json-config-btn"
                    onClick={handleLoadJson}
                    disabled={!jsonInput.trim()}
                    className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-xs shadow-sm transition disabled:opacity-50"
                  >
                    Apply Loaded Config
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Real-time 3D sync enabled • Total Cube Target: 10″ × 10″ × 10″
          </span>
          <button
            id="done-customizing-btn"
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition"
          >
            Done Editing
          </button>
        </div>
      </div>
    </div>
  );
};
