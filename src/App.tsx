import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BrickCanvas } from './components/BrickCanvas';
import { ControlsOverlay } from './components/ControlsOverlay';
import { TeachingModeOverlay } from './components/TeachingModeOverlay';
import { ExportShareModal } from './components/ExportShareModal';
import { BrickInspector } from './components/BrickInspector';
import { LayerPalettePicker } from './components/LayerPalettePicker';
import { ManualDesignEditor } from './components/ManualDesignEditor';
import { BRICKS_DATA, TOTAL_CUBE_DIMENSIONS } from './data/brickData';
import { COLOR_THEMES } from './data/themes';
import {
  BrickCanvasHandle,
  BrickCustomization,
  BrickData,
  CameraPreset,
  GlobalCustomization,
  LayerColorTheme,
} from './types';
import { getMuted, setMuted, playSlideInSound, playSlideOutSound } from './utils/audio';
import { parseSharedDesignFromUrl } from './utils/exportUtils';

export default function App() {
  const canvasRef = useRef<BrickCanvasHandle>(null);

  // Parse initial shared URL state (preserves all manual edits and detects student read-only view)
  const initialUrlState = useRef(parseSharedDesignFromUrl()).current;

  // Student read-only mode (locked, cannot edit, no edit UI)
  const [isStudentReadOnly, setIsStudentReadOnly] = useState<boolean>(
    initialUrlState.isStudentReadOnly
  );

  // Teaching presentation view
  const [isTeachingMode, setIsTeachingMode] = useState<boolean>(
    initialUrlState.isTeachingMode || initialUrlState.isStudentReadOnly
  );

  // Initial theme resolution
  const initialTheme = (() => {
    if (initialUrlState.payload?.themeId) {
      const found = COLOR_THEMES.find((t) => t.id === initialUrlState.payload?.themeId);
      if (found) return found;
    }
    return COLOR_THEMES[0];
  })();

  // Theme & Colors
  const [currentTheme, setCurrentTheme] = useState<LayerColorTheme>(initialTheme);
  const [customLayerColors, setCustomLayerColors] = useState<Record<number, string>>(
    initialUrlState.payload?.customLayerColors || {}
  );
  const [customBrickColors, setCustomBrickColors] = useState<Record<string, string>>(
    initialUrlState.payload?.customBrickColors || {}
  );
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isManualEditorOpen, setIsManualEditorOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Manual Brick Customizations (Letters, custom positions, colors, orientations)
  const [brickCustomizations, setBrickCustomizations] = useState<
    Record<string, BrickCustomization>
  >(initialUrlState.payload?.brickCustomizations || {});

  const [globalCustomization, setGlobalCustomization] = useState<GlobalCustomization>(
    initialUrlState.payload?.globalCustomization || {
      roughness: 0.42,
      metalness: 0.05,
      edgeOutline: true,
      edgeOutlineOpacity: 0.2,
      textColor: '#000000',
    }
  );

  // Brick extraction state (Set of brick IDs that are pulled out)
  const [extractedBrickIds, setExtractedBrickIds] = useState<Set<string>>(
    () => new Set(initialUrlState.payload?.extractedBrickIds || [])
  );
  const [selectedBrick, setSelectedBrick] = useState<BrickData | null>(null);
  const [hoveredBrick, setHoveredBrick] = useState<BrickData | null>(null);

  // Sliders and Viewport Controls
  const [explodeProgress, setExplodeProgress] = useState<number>(
    initialUrlState.payload?.explodeProgress !== undefined
      ? initialUrlState.payload.explodeProgress
      : 0
  );
  const [showDimensions, setShowDimensions] = useState<boolean>(
    initialUrlState.payload?.showDimensions !== undefined
      ? initialUrlState.payload.showDimensions
      : true
  );
  const [showLetters, setShowLetters] = useState<boolean>(
    initialUrlState.payload?.showLetters !== undefined
      ? initialUrlState.payload.showLetters
      : true
  );
  const [autoRotate, setAutoRotate] = useState<boolean>(
    initialUrlState.payload?.autoRotate || false
  );
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(
    initialUrlState.payload?.cameraPreset || 'reference'
  );
  const [isMutedState, setIsMutedState] = useState<boolean>(false);

  // Auto-play step sequence
  const [isPlayingSequence, setIsPlayingSequence] = useState<boolean>(false);

  // Audio mute handler
  const handleToggleMute = () => {
    const nextMuted = !isMutedState;
    setMuted(nextMuted);
    setIsMutedState(nextMuted);
  };

  // Toggle single brick extraction
  const handleToggleBrick = useCallback((brickId: string) => {
    setExtractedBrickIds((prev) => {
      const next = new Set(prev);
      if (next.has(brickId)) {
        next.delete(brickId);
      } else {
        next.add(brickId);
      }
      return next;
    });
  }, []);

  // Explode All (slide all bricks out)
  const handleExplodeAll = () => {
    const allIds = new Set(BRICKS_DATA.map((b) => b.id));
    setExtractedBrickIds(allIds);
    setExplodeProgress(0.5);
  };

  // Assemble All (slide all bricks back into solid cube)
  const handleAssembleAll = () => {
    setExtractedBrickIds(new Set());
    setExplodeProgress(0);
    setIsPlayingSequence(false);
  };

  // Update specific layer color
  const handleUpdateLayerColor = (layer: number, color: string) => {
    if (isStudentReadOnly) return;
    setCustomLayerColors((prev) => ({
      ...prev,
      [layer]: color,
    }));
  };

  // Reset custom layer colors
  const handleResetColors = () => {
    if (isStudentReadOnly) return;
    setCustomLayerColors({});
    setCustomBrickColors({});
  };

  // Manual brick customization handler
  const handleUpdateBrickCustomization = (
    brickId: string,
    custom: Partial<BrickCustomization>
  ) => {
    if (isStudentReadOnly) return;
    setBrickCustomizations((prev) => ({
      ...prev,
      [brickId]: {
        ...(prev[brickId] || {}),
        ...custom,
      },
    }));
  };

  // Reset a single brick customization
  const handleResetBrickCustomization = (brickId: string) => {
    if (isStudentReadOnly) return;
    setBrickCustomizations((prev) => {
      const next = { ...prev };
      delete next[brickId];
      return next;
    });
  };

  // Master reset all brick customizations
  const handleResetAllCustomizations = () => {
    if (isStudentReadOnly) return;
    setBrickCustomizations({});
    setGlobalCustomization({
      roughness: 0.42,
      metalness: 0.05,
      edgeOutline: true,
      edgeOutlineOpacity: 0.2,
      textColor: '#000000',
    });
  };

  // Update global customization
  const handleUpdateGlobalCustomization = (custom: Partial<GlobalCustomization>) => {
    if (isStudentReadOnly) return;
    setGlobalCustomization((prev) => ({
      ...prev,
      ...custom,
    }));
  };

  // Resolve color for a brick
  const getBrickColor = useCallback(
    (brick: BrickData): string => {
      if (brickCustomizations[brick.id]?.color) {
        return brickCustomizations[brick.id].color!;
      }
      if (customBrickColors[brick.id]) {
        return customBrickColors[brick.id];
      }
      if (customLayerColors[brick.layer]) {
        return customLayerColors[brick.layer];
      }
      if (currentTheme.specialColors && currentTheme.specialColors[brick.id]) {
        return currentTheme.specialColors[brick.id];
      }
      const layerNum = brick.layer as 1 | 2 | 3 | 4 | 5;
      return currentTheme.layerColors[layerNum] || '#347C8C';
    },
    [currentTheme, customLayerColors, customBrickColors, brickCustomizations]
  );

  // Auto-play sequence logic
  useEffect(() => {
    if (!isPlayingSequence) return;

    let stepIndex = 0;
    const interval = setInterval(() => {
      const brick = BRICKS_DATA[stepIndex % BRICKS_DATA.length];
      setExtractedBrickIds((prev) => {
        const next = new Set(prev);
        if (next.has(brick.id)) {
          next.delete(brick.id);
          playSlideInSound();
        } else {
          next.add(brick.id);
          playSlideOutSound();
        }
        return next;
      });
      setSelectedBrick(brick);
      stepIndex++;
    }, 1100);

    return () => clearInterval(interval);
  }, [isPlayingSequence]);

  const isAllExtracted = extractedBrickIds.size === BRICKS_DATA.length;

  return (
    <div
      className={`w-screen h-screen flex flex-col overflow-hidden select-none font-sans ${
        themeMode === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Pure 3D Design Viewport */}
      <main className="relative flex-1 w-full h-full">
        {/* Three.js Canvas */}
        <BrickCanvas
          ref={canvasRef}
          currentTheme={currentTheme}
          customLayerColors={customLayerColors}
          customBrickColors={customBrickColors}
          brickCustomizations={brickCustomizations}
          globalCustomization={globalCustomization}
          extractedBrickIds={extractedBrickIds}
          onToggleBrick={handleToggleBrick}
          onHoverBrick={setHoveredBrick}
          selectedBrickId={selectedBrick?.id || null}
          explodeProgress={explodeProgress}
          showDimensions={showDimensions}
          showLetters={showLetters}
          autoRotate={autoRotate}
          cameraPreset={cameraPreset}
          themeMode={themeMode}
        />

        {/* Dynamic Overlays: Teaching Mode (Pure Design View) OR Full Controls Overlay */}
        {isTeachingMode || isStudentReadOnly ? (
          <TeachingModeOverlay
            explodeProgress={explodeProgress}
            onExplodeChange={setExplodeProgress}
            onExplodeAll={handleExplodeAll}
            onAssembleAll={handleAssembleAll}
            isAllExtracted={isAllExtracted}
            autoRotate={autoRotate}
            onToggleAutoRotate={() => setAutoRotate(!autoRotate)}
            showDimensions={showDimensions}
            onToggleDimensions={() => setShowDimensions(!showDimensions)}
            showLetters={showLetters}
            onToggleLetters={() => setShowLetters(!showLetters)}
            cameraPreset={cameraPreset}
            onSelectCameraPreset={setCameraPreset}
            onExitTeachingMode={() => {
              if (isStudentReadOnly) return;
              setIsTeachingMode(false);
              const url = new URL(window.location.href);
              url.searchParams.delete('mode');
              url.searchParams.delete('view');
              window.history.replaceState({}, '', url.toString());
            }}
            onOpenExportModal={() => setIsExportModalOpen(true)}
            isStudentReadOnly={isStudentReadOnly}
            themeMode={themeMode}
            onToggleThemeMode={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
            isMuted={isMutedState}
            onToggleMute={handleToggleMute}
          />
        ) : (
          <ControlsOverlay
            explodeProgress={explodeProgress}
            onExplodeChange={setExplodeProgress}
            onExplodeAll={handleExplodeAll}
            onAssembleAll={handleAssembleAll}
            isAllExtracted={isAllExtracted}
            autoRotate={autoRotate}
            onToggleAutoRotate={() => setAutoRotate(!autoRotate)}
            showDimensions={showDimensions}
            onToggleDimensions={() => setShowDimensions(!showDimensions)}
            showLetters={showLetters}
            onToggleLetters={() => setShowLetters(!showLetters)}
            isMuted={isMutedState}
            onToggleMute={handleToggleMute}
            cameraPreset={cameraPreset}
            onSelectCameraPreset={setCameraPreset}
            currentTheme={currentTheme}
            onOpenPaletteModal={() => setIsPaletteOpen(true)}
            onOpenManualEditor={() => setIsManualEditorOpen(true)}
            onOpenExportModal={() => setIsExportModalOpen(true)}
            onEnterTeachingMode={() => setIsTeachingMode(true)}
            themeMode={themeMode}
            onToggleThemeMode={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
            isPlayingSequence={isPlayingSequence}
            onTogglePlaySequence={() => setIsPlayingSequence(!isPlayingSequence)}
          />
        )}
      </main>

      {/* Pure Design Export & Share Modal */}
      {!isStudentReadOnly && (
        <ExportShareModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          canvasRef={canvasRef}
          onEnterTeachingMode={() => setIsTeachingMode(true)}
          onSelectCameraPreset={setCameraPreset}
          currentTheme={currentTheme}
          customLayerColors={customLayerColors}
          customBrickColors={customBrickColors}
          brickCustomizations={brickCustomizations}
          globalCustomization={globalCustomization}
          showDimensions={showDimensions}
          showLetters={showLetters}
          cameraPreset={cameraPreset}
          explodeProgress={explodeProgress}
          extractedBrickIds={Array.from(extractedBrickIds)}
          autoRotate={autoRotate}
          themeMode={themeMode}
        />
      )}

      {/* Layer Palette Picker Modal */}
      {!isStudentReadOnly && (
        <LayerPalettePicker
          isOpen={isPaletteOpen}
          onClose={() => setIsPaletteOpen(false)}
          currentTheme={currentTheme}
          onSelectTheme={(theme) => {
            setCurrentTheme(theme);
            setCustomLayerColors({});
          }}
          customLayerColors={customLayerColors}
          onUpdateLayerColor={handleUpdateLayerColor}
          onResetColors={handleResetColors}
        />
      )}

      {/* Full 3D Manual Design Customizer Modal */}
      {!isStudentReadOnly && (
        <ManualDesignEditor
          isOpen={isManualEditorOpen}
          onClose={() => setIsManualEditorOpen(false)}
          brickCustomizations={brickCustomizations}
          onUpdateBrickCustomization={handleUpdateBrickCustomization}
          onResetBrickCustomization={handleResetBrickCustomization}
          onResetAllCustomizations={handleResetAllCustomizations}
          globalCustomization={globalCustomization}
          onUpdateGlobalCustomization={handleUpdateGlobalCustomization}
          currentTheme={currentTheme}
          getBrickColor={getBrickColor}
          selectedBrickId={selectedBrick?.id || null}
          onSelectBrick={setSelectedBrick}
          onOpenExportModal={() => setIsExportModalOpen(true)}
        />
      )}
    </div>
  );
}
