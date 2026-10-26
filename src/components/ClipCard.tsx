import React, { useState, useRef } from 'react';
import {
  Play,
  Pause,
  Sliders,
  Download,
  Flame,
  CheckCircle,
  Clock,
  Sparkles,
  Volume2,
  VolumeX,
  Share2,
  Check,
  Youtube,
} from 'lucide-react';
import { ClipSegment, getScoreCategory, formatTimestamp, generateSocialSharePayload } from '../utils/clipEngine';

interface ClipCardProps {
  clip: ClipSegment;
  onEditClip: (clip: ClipSegment) => void;
  onQuickExport: (clip: ClipSegment) => void;
  isSelected?: boolean;
  onToggleSelect?: (clipId: string) => void;
  onQuickShare?: (clip: ClipSegment) => void;
}

export const ClipCard: React.FC<ClipCardProps> = ({
  clip,
  onEditClip,
  onQuickExport,
  isSelected = false,
  onToggleSelect,
  onQuickShare,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const scoreInfo = getScoreCategory(clip.viralScore);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          // Autoplay policy prevented playback, silent fallback
        });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative flex flex-col rounded-2xl border transition-all duration-300 overflow-hidden ${
        isSelected
          ? 'border-purple-500 ring-2 ring-purple-500/80 bg-zinc-900 shadow-xl shadow-purple-950/40'
          : 'border-zinc-800 bg-zinc-900/60 hover:border-purple-500/50 hover:bg-zinc-900/90 hover:shadow-2xl hover:shadow-purple-950/40'
      }`}
    >
      {/* 9:16 Aspect Ratio Video Preview Box */}
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-zinc-950">
        {/* Background Video */}
        <video
          ref={videoRef}
          src={clip.videoUrl}
          poster={clip.thumbnailUrl}
          muted={isMuted}
          loop
          playsInline
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Dark subtle overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-black/60 pointer-events-none" />

        {/* Top Badges & Select Checkbox */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-20">
          <div className="flex items-center gap-2">
            {/* Merge Selection Checkbox */}
            {onToggleSelect && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSelect(clip.id);
                }}
                className={`flex h-6 w-6 items-center justify-center rounded-lg border transition-all ${
                  isSelected
                    ? 'border-purple-400 bg-purple-600 text-white shadow-md shadow-purple-600/40'
                    : 'border-white/30 bg-black/60 text-transparent hover:border-white/60'
                }`}
                aria-label={isSelected ? `Deselect ${clip.title}` : `Select ${clip.title} to merge`}
                title="Select to merge into a sequence"
              >
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </button>
            )}

            {/* Viral Score Badge */}
            <div
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 backdrop-blur-md shadow-lg ${scoreInfo.badgeBg}`}
              title={`Viral Score ${clip.viralScore}/100: ${scoreInfo.label}`}
            >
              <Flame className="h-3.5 w-3.5 fill-current" />
              <span className="text-xs font-black tracking-tight">
                {clip.viralScore}/100
              </span>
            </div>
          </div>

          {/* Duration Badge */}
          <div className="flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-zinc-300 border border-white/10">
            <Clock className="h-3 w-3" />
            <span>{Math.round(clip.duration)}s</span>
          </div>
        </div>

        {/* Punchy 3-Word Hook Floating Label */}
        <div className="absolute top-14 left-3 right-3 z-10">
          <div className="inline-block rounded-lg bg-yellow-400 text-zinc-950 font-black text-[11px] uppercase tracking-wider px-2.5 py-1 shadow-[0_4px_12px_rgba(250,204,21,0.5)] border border-black/40">
            🔥 {clip.hook}
          </div>
        </div>

        {/* Hover Face Tracking Simulation Overlay */}
        {isHovered && (
          <div
            className="absolute rounded-lg border-2 border-dashed border-purple-400/80 bg-purple-500/10 transition-all pointer-events-none"
            style={{
              left: `${clip.faceTrackingCoordinates.x}%`,
              top: `${clip.faceTrackingCoordinates.y}%`,
              width: `${clip.faceTrackingCoordinates.width}%`,
              height: `${clip.faceTrackingCoordinates.height}%`,
            }}
          >
            <span className="absolute -top-5 left-0 rounded bg-purple-600 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
              AI Face Lock
            </span>
          </div>
        )}

        {/* Subtitle simulation preview in thumbnail */}
        <div className="absolute bottom-16 left-3 right-3 text-center pointer-events-none z-10">
          <div className="inline-block rounded-md bg-black/70 backdrop-blur-sm px-2.5 py-1 text-xs font-black uppercase text-white tracking-wide border border-white/10">
            <span className="text-yellow-400 font-extrabold">{clip.words[0]?.word || 'Watch'}</span>{' '}
            {clip.words.slice(1, 4).map((w) => w.word).join(' ')}
          </div>
        </div>

        {/* Play/Pause & Sound controls on hover */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10">
          <button
            onClick={() => {
              if (videoRef.current) {
                if (isPlaying) {
                  videoRef.current.pause();
                  setIsPlaying(false);
                } else {
                  videoRef.current.play();
                  setIsPlaying(true);
                }
              }
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 backdrop-blur-md text-white hover:bg-black transition-colors"
            aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </button>

          <button
            onClick={() => {
              if (videoRef.current) {
                videoRef.current.muted = !isMuted;
                setIsMuted(!isMuted);
              }
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 backdrop-blur-md text-white hover:bg-black transition-colors"
            aria-label={isMuted ? 'Unmute preview' : 'Mute preview'}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Card Info Section */}
      <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
        <div>
          {/* Timestamp range, category & source */}
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span className="font-mono text-zinc-400">
              {formatTimestamp(clip.startTime)} - {formatTimestamp(clip.endTime)}
            </span>
            <div className="flex items-center gap-1.5">
              {clip.youtubeVideoId && (
                <span className="flex items-center gap-1 rounded bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-red-400">
                  <Youtube className="h-2.5 w-2.5 text-red-500" />
                  YouTube
                </span>
              )}
              <span className="rounded bg-zinc-800 px-2 py-0.5 font-medium text-zinc-300">
                {clip.category}
              </span>
            </div>
          </div>

          {/* Clip Title */}
          <h3 className="mt-2 text-sm font-bold text-white line-clamp-2 leading-snug group-hover:text-purple-300 transition-colors">
            {clip.title}
          </h3>

          {/* Top Viral Reason */}
          <p className="mt-1.5 text-[11px] text-zinc-400 line-clamp-2 flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-purple-400 flex-shrink-0" />
            <span>{clip.viralReasons[0]}</span>
          </p>
        </div>

        {/* Action Buttons: Edit, Quick Export, Quick Share */}
        <div className="grid grid-cols-6 gap-2 pt-2 border-t border-zinc-800/80">
          <button
            onClick={() => onEditClip(clip)}
            className="col-span-4 flex items-center justify-center gap-1.5 rounded-xl bg-purple-600/20 border border-purple-500/40 px-3 py-2 text-xs font-bold text-purple-300 hover:bg-purple-600 hover:text-white transition-all active:scale-95 shadow-sm"
            aria-label={`Customize ${clip.title}`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Customize / Edit</span>
          </button>

          <button
            onClick={() => onQuickExport(clip)}
            className="col-span-1 flex items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors"
            title="Quick Export Clip (Free, 0 Watermark)"
            aria-label="Export clip directly"
          >
            <Download className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => {
              if (onQuickShare) {
                onQuickShare(clip);
              } else {
                onQuickExport(clip);
              }
            }}
            className="col-span-1 flex items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors"
            title="Share directly to TikTok / IG Reels / YouTube Shorts"
            aria-label="Share clip"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
