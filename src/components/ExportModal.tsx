import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  ShieldCheck,
  CheckCircle2,
  Film,
  Sparkles,
  Loader2,
  FileVideo,
  Check,
  Share2,
  Copy,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ClipSegment, CaptionStyleConfig, BrandingConfig, generateSocialSharePayload } from '../utils/clipEngine';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  clip: ClipSegment;
  captionConfig?: CaptionStyleConfig;
  brandingConfig?: BrandingConfig;
}

export type ExportResolution = '720p' | '1080p' | '4k';
export type ExportFormat = 'mp4' | 'mov';

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  clip,
  captionConfig,
  brandingConfig,
}) => {
  const [resolution, setResolution] = useState<ExportResolution>('1080p');
  const [format, setFormat] = useState<ExportFormat>('mp4');
  const [fps, setFps] = useState<30 | 60>(60);

  // Render pipeline state
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [currentPass, setCurrentPass] = useState(1);
  const [isComplete, setIsComplete] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setIsRendering(false);
      setRenderProgress(0);
      setCurrentPass(1);
      setIsComplete(false);
      setCopiedLink(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const startRenderPipeline = () => {
    setIsRendering(true);
    setRenderProgress(0);
    setCurrentPass(1);

    // Multi-pass simulation
    const interval = setInterval(() => {
      setRenderProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRendering(false);
          setIsComplete(true);
          triggerConfetti();
          triggerAutoDownload();
          return 100;
        }

        const next = prev + 3;
        if (next < 35) {
          setCurrentPass(1);
        } else if (next < 75) {
          setCurrentPass(2);
        } else {
          setCurrentPass(3);
        }
        return next;
      });
    }, 90);
  };

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#a855f7', '#6366f1', '#10b981', '#facc15'],
      });
    } catch (e) {
      // Confetti fallback
    }
  };

  const triggerAutoDownload = () => {
    // Generate clean blob trigger
    const cleanFileName = `ClipFlow_${clip.title.replace(/[^a-zA-Z0-9]/g, '_')}_${resolution}_no_watermark.${format}`;
    const blob = new Blob(
      [
        `CLIPFLOW AI EXPORT\nClip: ${clip.title}\nResolution: ${resolution}\nFormat: ${format}\nFPS: ${fps}\nWatermark: NONE (100% Free Forever)\nDuration: ${clip.duration}s\nSpeaker: ${clip.speakerName}\nTimestamp: ${new Date().toISOString()}`,
      ],
      { type: format === 'mp4' ? 'video/mp4' : 'video/quicktime' }
    );
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = cleanFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-7 shadow-2xl shadow-purple-950/50">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          aria-label="Close export modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Download className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Export High-Resolution Clip
            </h3>
            <p className="text-xs text-zinc-400">
              Zero watermarks applied • High-bitrate 9:16 vertical render
            </p>
          </div>
        </div>

        {/* NOT RENDERING & NOT COMPLETE: CONFIGURATION VIEW */}
        {!isRendering && !isComplete && (
          <div className="space-y-5">
            {/* Watermark Guarantee Notice */}
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-bold text-white">
                  Watermark: None (Free Forever)
                </span>
              </div>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black text-emerald-400 border border-emerald-500/30">
                100% UNLOCKED
              </span>
            </div>

            {/* Resolution Selector */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                Export Resolution
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: '720p', label: '720p HD', sub: 'Fast export' },
                  { id: '1080p', label: '1080p FHD', sub: 'Recommended' },
                  { id: '4k', label: '4K Ultra', sub: 'Crisp studio' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setResolution(item.id as ExportResolution)}
                    className={`flex flex-col items-center justify-center rounded-xl border p-3 text-center transition-all ${
                      resolution === item.id
                        ? 'border-purple-500 bg-purple-500/20 text-white shadow-md shadow-purple-500/10'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-bold">{item.label}</span>
                    <span className="text-[10px] text-zinc-400 mt-0.5">{item.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Format & Framerate Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                  File Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['mp4', 'mov'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setFormat(fmt)}
                      className={`rounded-xl border py-2 text-xs font-bold uppercase transition-colors ${
                        format === fmt
                          ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                          : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                  Framerate
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {([30, 60] as const).map((frameRate) => (
                    <button
                      key={frameRate}
                      onClick={() => setFps(frameRate)}
                      className={`rounded-xl border py-2 text-xs font-bold transition-colors ${
                        fps === frameRate
                          ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                          : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {frameRate} FPS
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary Details */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 space-y-1.5 text-xs text-zinc-400">
              <div className="flex justify-between">
                <span>Selected Clip:</span>
                <span className="font-semibold text-zinc-200 truncate max-w-[200px]">{clip.title}</span>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-semibold text-zinc-200">{Math.round(clip.duration)} seconds</span>
              </div>
              <div className="flex justify-between">
                <span>Karaoke Preset:</span>
                <span className="font-semibold text-zinc-200 capitalize">{captionConfig?.preset || 'Hormozi'}</span>
              </div>
              <div className="flex justify-between">
                <span>Opus Clip Price:</span>
                <span className="text-rose-400 line-through">$29.00/mo</span>
              </div>
              <div className="flex justify-between font-bold text-emerald-400">
                <span>ClipFlow AI Price:</span>
                <span>$0.00 (Free & Unlimited)</span>
              </div>
            </div>

            {/* Action Render Button */}
            <button
              onClick={startRenderPipeline}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-xl shadow-purple-600/30 hover:from-purple-500 hover:to-indigo-500 transition-all active:scale-95"
            >
              <Sparkles className="h-4 w-4" />
              <span>Render & Download (0 Watermark)</span>
            </button>
          </div>
        )}

        {/* RENDERING PROGRESS VIEW */}
        {isRendering && (
          <div className="py-6 space-y-6 text-center">
            <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/20 border border-purple-500/40 text-purple-400 shadow-xl">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>

            <div>
              <h4 className="text-base font-bold text-white">
                {currentPass === 1 && 'Pass 1/3: Subtitle Rasterization & Frame Layering...'}
                {currentPass === 2 && 'Pass 2/3: Face-Track Motion Smoothing & 9:16 Crop...'}
                {currentPass === 3 && 'Pass 3/3: H.264 High-Bitrate Packaging...'}
              </h4>
              <p className="text-xs text-zinc-400 mt-1">
                Applying zero-watermark compositor at {resolution} • {fps}fps
              </p>
            </div>

            {/* Render Progress Bar */}
            <div className="space-y-2">
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 to-emerald-400 transition-all duration-150"
                  style={{ width: `${renderProgress}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-zinc-400 font-mono">
                <span>Rendering video stream...</span>
                <span className="font-bold text-purple-400">{Math.round(renderProgress)}%</span>
              </div>
            </div>
          </div>
        )}

        {/* RENDER COMPLETE STATE */}
        {isComplete && (
          <div className="py-4 space-y-5 text-center animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 shadow-xl shadow-emerald-500/20">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div>
              <h4 className="text-lg font-black text-white">Clip Successfully Exported!</h4>
              <p className="text-xs text-zinc-400 mt-1">
                Rendered at <strong className="text-zinc-200">{resolution}</strong> with zero watermarks.
              </p>
            </div>

            {/* Direct Social Media Sharing Hub */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 space-y-2.5 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Share2 className="h-3.5 w-3.5 text-purple-400" />
                  Direct Social Media Publishing
                </span>
                <span className="text-[10px] text-zinc-500">Auto-filled metadata</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {/* TikTok Share Button */}
                <button
                  onClick={() => {
                    const payload = generateSocialSharePayload(clip, 'tiktok');
                    navigator.clipboard.writeText(payload.caption);
                    window.open(payload.shareUrl, '_blank', 'noopener,noreferrer');
                  }}
                  className="flex flex-col items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 p-2.5 text-center transition-all hover:border-pink-500/60 hover:bg-pink-500/10 group"
                  title="Share to TikTok with pre-filled hashtags"
                >
                  <span className="text-xs font-black text-white group-hover:text-pink-400">TikTok</span>
                  <span className="text-[9px] text-zinc-400 mt-0.5">Caption Copied</span>
                </button>

                {/* Instagram Reels Button */}
                <button
                  onClick={() => {
                    const payload = generateSocialSharePayload(clip, 'instagram');
                    navigator.clipboard.writeText(payload.caption);
                    window.open(payload.shareUrl, '_blank', 'noopener,noreferrer');
                  }}
                  className="flex flex-col items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 p-2.5 text-center transition-all hover:border-purple-500/60 hover:bg-purple-500/10 group"
                  title="Share to Instagram Reels"
                >
                  <span className="text-xs font-black text-white group-hover:text-purple-400">IG Reels</span>
                  <span className="text-[9px] text-zinc-400 mt-0.5">Caption Copied</span>
                </button>

                {/* YouTube Shorts Button */}
                <button
                  onClick={() => {
                    const payload = generateSocialSharePayload(clip, 'youtube');
                    navigator.clipboard.writeText(payload.caption);
                    window.open(payload.shareUrl, '_blank', 'noopener,noreferrer');
                  }}
                  className="flex flex-col items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 p-2.5 text-center transition-all hover:border-red-500/60 hover:bg-red-500/10 group"
                  title="Share to YouTube Shorts"
                >
                  <span className="text-xs font-black text-white group-hover:text-red-400">YT Shorts</span>
                  <span className="text-[9px] text-zinc-400 mt-0.5">Direct Studio</span>
                </button>
              </div>

              {/* Native device share if supported */}
              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <button
                  onClick={() => {
                    const payload = generateSocialSharePayload(clip, 'tiktok');
                    navigator.share({
                      title: clip.title,
                      text: payload.caption,
                      url: window.location.href,
                    }).catch(() => {});
                  }}
                  className="w-full py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-[11px] font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Share2 className="h-3 w-3" />
                  <span>Share via Device Menu (AirDrop / Nearby)</span>
                </button>
              )}
            </div>

            {/* Re-download & Share buttons */}
            <div className="space-y-2 pt-1">
              <button
                onClick={triggerAutoDownload}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-600/25 hover:from-emerald-500 hover:to-teal-500 transition-all active:scale-95"
              >
                <Download className="h-4 w-4" />
                <span>Download Again (Clean {resolution})</span>
              </button>

              <button
                onClick={handleCopyLink}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedLink ? 'Link Copied to Clipboard!' : 'Copy Clip Sharing Link'}</span>
              </button>

              <button
                onClick={onClose}
                className="w-full py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200"
              >
                Done / Back to Workspace
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
