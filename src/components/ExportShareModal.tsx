import React, { useState } from 'react';
import {
  Share2,
  Download,
  Copy,
  Check,
  Image,
  Box,
  MonitorPlay,
  FileCode,
  Sparkles,
  ExternalLink,
  Printer,
  X,
  Layers,
  Camera,
  Info,
  Lock,
  Eye,
  Type,
  Palette,
  Move
} from 'lucide-react';
import {
  BrickCanvasHandle,
  BrickCustomization,
  CameraPreset,
  GlobalCustomization,
  LayerColorTheme,
} from '../types';
import {
  downloadFile,
  generateShareableDesignUrl,
  SharedDesignPayload,
} from '../utils/exportUtils';
import { playClickSound } from '../utils/audio';

interface ExportShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  canvasRef: React.RefObject<BrickCanvasHandle | null>;
  onEnterTeachingMode: () => void;
  onSelectCameraPreset?: (preset: CameraPreset) => void;
  
  // Customization state to serialize
  currentTheme: LayerColorTheme;
  customLayerColors: Record<number, string>;
  customBrickColors: Record<string, string>;
  brickCustomizations: Record<string, BrickCustomization>;
  globalCustomization: GlobalCustomization;
  showDimensions: boolean;
  showLetters: boolean;
  cameraPreset: CameraPreset;
  explodeProgress: number;
  extractedBrickIds?: string[];
  autoRotate?: boolean;
  
  themeMode: 'light' | 'dark';
}

export const ExportShareModal: React.FC<ExportShareModalProps> = ({
  isOpen,
  onClose,
  canvasRef,
  onEnterTeachingMode,
  onSelectCameraPreset,
  currentTheme,
  customLayerColors,
  customBrickColors,
  brickCustomizations,
  globalCustomization,
  showDimensions,
  showLetters,
  cameraPreset,
  explodeProgress,
  extractedBrickIds,
  autoRotate,
  themeMode,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [isExportingGLB, setIsExportingGLB] = useState(false);
  const [imageBgType, setImageBgType] = useState<'transparent' | 'studio' | 'dark'>('transparent');
  const [imageScale, setImageScale] = useState<number>(2); // 2x (Full HD / 4K)

  if (!isOpen) return null;

  const designPayload: SharedDesignPayload = {
    themeId: currentTheme.id,
    customLayerColors,
    customBrickColors,
    brickCustomizations,
    globalCustomization,
    showDimensions,
    showLetters,
    cameraPreset,
    explodeProgress,
    extractedBrickIds,
    autoRotate,
  };

  // Generate URL that embeds all manual edits and locks out editing
  const cleanStudentTeachingUrl = generateShareableDesignUrl(designPayload, true);
  const embedIframeCode = `<iframe src="${cleanStudentTeachingUrl}" width="100%" height="600" style="border:none;border-radius:16px;" allow="accelerometer; autoplay; encrypted-media; gyroscope;" allowfullscreen></iframe>`;

  // Count specific manual customizations to show reassurance badges
  const customBrickList: BrickCustomization[] = Object.values(brickCustomizations);
  const customLettersCount = customBrickList.filter((cz) => cz.letter !== undefined || cz.letterFace || cz.letterRotation || cz.letterScale || cz.letterColor).length;
  const customColorsCount = customBrickList.filter((cz) => !!cz.color).length + Object.keys(customBrickColors).length + Object.keys(customLayerColors).length;
  const customPositionsCount = customBrickList.filter((cz) => !!cz.positionOffset || !!cz.sizeOverride || !!cz.slideDistance).length;
  const customVisibilityCount = customBrickList.filter((cz) => cz.hidden || cz.wireframe || (cz.opacity !== undefined && cz.opacity < 1.0)).length;

  const handleCopyLink = () => {
    playClickSound();
    navigator.clipboard.writeText(cleanStudentTeachingUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyEmbed = () => {
    playClickSound();
    navigator.clipboard.writeText(embedIframeCode);
    setCopiedEmbed(true);
    setTimeout(() => setCopiedEmbed(false), 2500);
  };

  const handleOpenStudentPreview = () => {
    playClickSound();
    window.open(cleanStudentTeachingUrl, '_blank');
  };

  const handleDownloadImage = async () => {
    if (!canvasRef.current) return;
    try {
      playClickSound();
      setIsExportingImage(true);
      const bg =
        imageBgType === 'transparent'
          ? undefined
          : imageBgType === 'dark'
          ? '#0f172a'
          : '#f8fafc';

      const dataUrl = await canvasRef.current.captureImage({
        transparent: imageBgType === 'transparent',
        backgroundColor: bg,
        scale: imageScale,
      });

      const filename = `10-brick-design-${imageBgType}-${Date.now()}.png`;
      downloadFile(dataUrl, filename);
    } catch (err) {
      console.error('Image capture failed:', err);
    } finally {
      setIsExportingImage(false);
    }
  };

  const handleDownloadGLB = async () => {
    if (!canvasRef.current) return;
    try {
      playClickSound();
      setIsExportingGLB(true);
      await canvasRef.current.exportGLB('10-brick-assembly-custom-design.glb');
    } catch (err) {
      console.error('GLB export failed:', err);
    } finally {
      setIsExportingGLB(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
                Share & Export Design (Teaching View-Only)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All manually added customizations, letters, positions & colors are preserved in the link
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-slate-800 dark:text-slate-100">
          {/* Option 1: View-Only Student Link (Includes All Manual Edits) */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h4 className="font-bold text-sm text-indigo-950 dark:text-indigo-200">
                  1. Teaching Share Link (All Manual Additions Included + Read-Only)
                </h4>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                <Check className="w-3 h-3" />
                All Edits Embedded
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Aapne jo bhi <strong>brick letters, rotations, custom names, surface placements, sizes, positions, aur colors manually add kiye hain</strong>, wo sab is link ke andar securely pack hain.
              Student ke paas <strong>koi edit button nahi aayega</strong> aur wo aapka exact model 3D me dekh sakega.
            </p>

            {/* Customization Details Badges */}
            <div className="flex flex-wrap items-center gap-1.5 py-1">
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 px-2.5 py-1 rounded-lg border border-slate-200/70 dark:border-slate-800">
                <span>Theme: <strong className="text-indigo-600 dark:text-indigo-400">{currentTheme.name}</strong></span>
              </div>
              {customLettersCount > 0 && (
                <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1 bg-emerald-100/70 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                  <Type className="w-3 h-3" />
                  <span>{customLettersCount} Custom Letter/Text</span>
                </div>
              )}
              {customColorsCount > 0 && (
                <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-1 bg-teal-100/70 dark:bg-teal-950/60 px-2.5 py-1 rounded-lg border border-teal-200 dark:border-teal-800">
                  <Palette className="w-3 h-3" />
                  <span>{customColorsCount} Color Overrides</span>
                </div>
              )}
              {customPositionsCount > 0 && (
                <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1 bg-amber-100/70 dark:bg-amber-950/60 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-800">
                  <Move className="w-3 h-3" />
                  <span>{customPositionsCount} Position/Size Shifts</span>
                </div>
              )}
              {customVisibilityCount > 0 && (
                <div className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-1 bg-purple-100/70 dark:bg-purple-950/60 px-2.5 py-1 rounded-lg border border-purple-200 dark:border-purple-800">
                  <span>{customVisibilityCount} Visibility Modifiers</span>
                </div>
              )}
            </div>

            {/* URL Input & Copy Button */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={cleanStudentTeachingUrl}
                className="flex-1 px-3 py-2 text-xs font-mono rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 select-all"
              />
              <button
                onClick={handleCopyLink}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                  copiedLink
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={handleOpenStudentPreview}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/50 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Test in New Tab (Student View)</span>
              </button>

              <button
                onClick={() => {
                  playClickSound();
                  onClose();
                  onEnterTeachingMode();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <MonitorPlay className="w-3.5 h-3.5 text-teal-600" />
                <span>Enter Clean Teaching View</span>
              </button>

              <button
                onClick={handleCopyEmbed}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>{copiedEmbed ? 'Embed Code Copied!' : 'Copy Embed Code for LMS'}</span>
              </button>
            </div>
          </div>

          {/* Option 2: High-Resolution Pure Image Export */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Image className="w-5 h-5 text-teal-600" />
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  2. Download Pure 3D Design Image (Ultra-HD PNG)
                </h4>
              </div>
              <span className="text-[10px] font-semibold text-slate-400">Zero UI Clutter</span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Slides, PDF notes, or presentations ke liye crisp 4K image download karein with transparent ya white background.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">
                  Background:
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'transparent', label: 'Transparent' },
                    { id: 'studio', label: 'Studio' },
                    { id: 'dark', label: 'Dark' },
                  ].map((bg) => (
                    <button
                      key={bg.id}
                      onClick={() => {
                        playClickSound();
                        setImageBgType(bg.id as any);
                      }}
                      className={`py-1.5 px-1 rounded-xl text-[11px] font-bold text-center border transition ${
                        imageBgType === bg.id
                          ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {bg.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">
                  Resolution:
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { scale: 2, label: 'Full HD / 2K' },
                    { scale: 3, label: 'Ultra HD / 4K' },
                  ].map((res) => (
                    <button
                      key={res.scale}
                      onClick={() => {
                        playClickSound();
                        setImageScale(res.scale);
                      }}
                      className={`py-1.5 px-1 rounded-xl text-[11px] font-bold text-center border transition ${
                        imageScale === res.scale
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {res.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleDownloadImage}
              disabled={isExportingImage}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isExportingImage ? 'Generating High-Res Image...' : 'Download Pure Design PNG'}</span>
            </button>
          </div>

          {/* Option 3: 3D Model (.GLB) for PowerPoint & 3D Tools */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Box className="w-5 h-5 text-amber-600" />
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  3. Export 3D Model File (.GLB)
                </h4>
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded-md">
                PowerPoint / CAD
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Microsoft PowerPoint (<strong>Insert → 3D Models</strong>), Blender, ya Keynote me import karke 3D me live interact karein.
            </p>

            <button
              onClick={handleDownloadGLB}
              disabled={isExportingGLB}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isExportingGLB ? 'Exporting 3D Model...' : 'Download 3D Model (.GLB File)'}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <Info className="w-4 h-4 text-indigo-500" />
            <span>Viewer will not be able to edit or modify the model</span>
          </div>
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
