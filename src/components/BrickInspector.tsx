import React from 'react';
import { BRICKS_DATA } from '../data/brickData';
import { BrickData } from '../types';
import { Layers, ArrowUpRight, ArrowDownLeft, Info, Box, Sliders } from 'lucide-react';
import { playClickSound, playSlideInSound, playSlideOutSound } from '../utils/audio';

interface BrickInspectorProps {
  selectedBrick: BrickData | null;
  hoveredBrick: BrickData | null;
  extractedBrickIds: Set<string>;
  onToggleBrick: (brickId: string) => void;
  onSelectBrick: (brick: BrickData | null) => void;
  getBrickColor: (brick: BrickData) => string;
  onUpdateBrickColor?: (brickId: string, color: string) => void;
  onOpenManualEditor?: () => void;
}

export const BrickInspector: React.FC<BrickInspectorProps> = ({
  selectedBrick,
  hoveredBrick,
  extractedBrickIds,
  onToggleBrick,
  onSelectBrick,
  getBrickColor,
  onUpdateBrickColor,
  onOpenManualEditor,
}) => {
  const activeBrick = selectedBrick || hoveredBrick || BRICKS_DATA[0];
  const isExtracted = extractedBrickIds.has(activeBrick.id);

  return (
    <div
      id="brick-inspector-panel"
      className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-xl flex flex-col gap-3 w-full"
    >
      {/* Active Brick Header & Specs */}
      <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl shadow-md flex items-center justify-center font-black text-white text-lg border border-black/20 shrink-0"
            style={{ backgroundColor: getBrickColor(activeBrick) }}
          >
            {activeBrick.letter}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                {activeBrick.name}
              </h4>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Layer {activeBrick.layer}
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
              2.5″ H × 5.0″ W × 10.0″ L (125 in³)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenManualEditor && (
            <button
              id="inspector-edit-brick-btn"
              onClick={() => {
                playClickSound();
                onOpenManualEditor();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold text-xs transition border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
              title="Manually Customize this Brick"
            >
              <Sliders className="w-3.5 h-3.5" />
              Customize
            </button>
          )}

          {/* Slide In / Out Toggle Button */}
          <button
            id={`toggle-active-brick-${activeBrick.id}`}
            onClick={() => {
              if (isExtracted) {
                playSlideInSound();
              } else {
                playSlideOutSound();
              }
              onToggleBrick(activeBrick.id);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold text-xs transition shadow-sm ${
              isExtracted
                ? 'bg-amber-500 hover:bg-amber-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {isExtracted ? (
              <>
                <ArrowDownLeft className="w-3.5 h-3.5" />
                Slide In
              </>
            ) : (
              <>
                <ArrowUpRight className="w-3.5 h-3.5" />
                Slide Out
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grid of all 10 Bricks Quick Selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Box className="w-3 h-3" />
            All 10 Interlocking Bricks
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
            Click to extract / dock
          </span>
        </div>

        <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
          {BRICKS_DATA.map((brick) => {
            const isOut = extractedBrickIds.has(brick.id);
            const isCurrent = activeBrick.id === brick.id;
            const brickColor = getBrickColor(brick);

            return (
              <button
                key={brick.id}
                id={`brick-card-btn-${brick.id}`}
                onClick={() => {
                  if (isOut) {
                    playSlideInSound();
                  } else {
                    playSlideOutSound();
                  }
                  onToggleBrick(brick.id);
                  onSelectBrick(brick);
                }}
                onMouseEnter={() => onSelectBrick(brick)}
                className={`flex flex-col items-center p-2 rounded-xl border transition relative group ${
                  isCurrent
                    ? 'border-indigo-500 dark:border-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/30 ring-1 ring-indigo-500'
                    : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white/60 dark:bg-slate-800/40'
                }`}
              >
                {/* Brick Letter Pill */}
                <div
                  className="w-7 h-7 rounded-lg text-white font-bold text-xs flex items-center justify-center shadow-sm border border-black/10 group-hover:scale-105 transition"
                  style={{ backgroundColor: brickColor }}
                >
                  {brick.letter}
                </div>

                <div className="text-[10px] font-semibold mt-1 text-slate-700 dark:text-slate-300">
                  L{brick.layer}
                </div>

                {/* Status Indicator */}
                <span
                  className={`text-[9px] font-bold px-1 rounded mt-0.5 ${
                    isOut
                      ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-400'
                  }`}
                >
                  {isOut ? 'OUT' : 'IN'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
