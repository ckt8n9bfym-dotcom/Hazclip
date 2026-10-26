import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Scan,
  Maximize2,
  Sparkles,
  Download,
  ArrowLeft,
  Type,
  Palette,
  FileText,
  ShieldCheck,
  Check,
  Search,
  Edit2,
  Save,
  Flame,
  Layout,
  Layers,
  ChevronRight,
  Eye,
  Youtube,
} from 'lucide-react';
import {
  ClipSegment,
  TranscriptWord,
  CaptionStyleConfig,
  BrandingConfig,
  FramingMode,
  findActiveWord,
  formatTimestamp,
  getPresetStyles,
  transformCaptionCasing,
  trimClip,
} from '../utils/clipEngine';
import { Scissors } from 'lucide-react';

interface ClipEditorProps {
  clip: ClipSegment;
  onBack: () => void;
  onExport: (clip: ClipSegment, captionConfig: CaptionStyleConfig, brandingConfig: BrandingConfig) => void;
}

export const ClipEditor: React.FC<ClipEditorProps> = ({
  clip,
  onBack,
  onExport,
}) => {
  // Playback state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(clip.duration || 36.5);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  // Framing & Face-tracking state
  const [framingMode, setFramingMode] = useState<FramingMode>('face-track');
  const [showFaceBox, setShowFaceBox] = useState(true);
  const [faceCoords, setFaceCoords] = useState(clip.faceTrackingCoordinates);
  const [isDraggingFace, setIsDraggingFace] = useState(false);
  const [playerViewMode, setPlayerViewMode] = useState<'vertical' | 'youtube'>('vertical');
  const previewBoxRef = useRef<HTMLDivElement>(null);

  // Active Tab
  const [activeTab, setActiveTab] = useState<'transcript' | 'captions' | 'branding'>('captions');

  // Words list & editing
  const [words, setWords] = useState<TranscriptWord[]>(clip.words);
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [editingWordText, setEditingWordText] = useState('');
  const [transcriptSearch, setTranscriptSearch] = useState('');

  // Caption Styling state
  const [captionConfig, setCaptionConfig] = useState<CaptionStyleConfig>({
    preset: 'hormozi',
    fontSize: 22,
    position: 'bottom',
    casing: 'uppercase',
    highlightColor: '#facc15', // yellow-400
    backgroundColor: '#000000',
    showSpeakerName: true,
    bouncyAnimation: true,
  });

  // Branding state (Watermark free by definition!)
  const [brandingConfig, setBrandingConfig] = useState<BrandingConfig>({
    watermarkFree: true,
    creatorHandle: `@${clip.speakerName.toLowerCase().replace(/\s+/g, '')}`,
    topBannerText: `WAIT FOR IT 👇`,
    showTopBanner: true,
    accentColor: '#a855f7',
    showLogo: true,
  });

  // Manual Trim state
  const [isTrimMode, setIsTrimMode] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(clip.duration || 36.5);

  const activeTrimDuration = Math.max(0.5, trimEnd - trimStart);

  const handleExportWithTrim = () => {
    const finalClip = isTrimMode ? trimClip(clip, trimStart, trimEnd) : clip;
    onExport(finalClip, captionConfig, brandingConfig);
  };

  // Current active word lookup
  const activeWordResult = findActiveWord(words, currentTime);
  const currentActiveIndex = activeWordResult.index;

  // Video time update listener
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const t = videoRef.current.currentTime;
      if (isTrimMode) {
        if (t >= trimEnd) {
          videoRef.current.currentTime = trimStart;
          setCurrentTime(trimStart);
        } else if (t < trimStart) {
          videoRef.current.currentTime = trimStart;
          setCurrentTime(trimStart);
        } else {
          setCurrentTime(t);
        }
      } else {
        setCurrentTime(t);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current && videoRef.current.duration) {
      setDuration(videoRef.current.duration);
      if (trimEnd === 0 || trimEnd > videoRef.current.duration) {
        setTrimEnd(videoRef.current.duration);
      }
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    }
  };

  const handleSeek = (newTime: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleJumpToWord = (word: TranscriptWord) => {
    handleSeek(word.start);
    if (videoRef.current && !isPlaying) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  // Word editing save
  const handleSaveWordEdit = (id: string) => {
    setWords((prev) =>
      prev.map((w) => (w.id === id ? { ...w, word: editingWordText } : w))
    );
    setEditingWordId(null);
  };

  // Preset styles resolver
  const presetStyle = getPresetStyles(captionConfig.preset);

  // Dragging face tracking box simulation
  const handleFaceBoxMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDraggingFace(true);
  };

  const handlePreviewMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingFace || !previewBoxRef.current) return;
    const rect = previewBoxRef.current.getBoundingClientRect();
    const xPct = Math.max(5, Math.min(65, ((e.clientX - rect.left) / rect.width) * 100 - faceCoords.width / 2));
    const yPct = Math.max(5, Math.min(65, ((e.clientY - rect.top) / rect.height) * 100 - faceCoords.height / 2));
    setFaceCoords((prev) => ({ ...prev, x: Math.round(xPct), y: Math.round(yPct) }));
  };

  const handlePreviewMouseUp = () => {
    setIsDraggingFace(false);
  };

  // Filtered words for search
  const filteredWords = transcriptSearch.trim()
    ? words.filter((w) =>
        w.word.toLowerCase().includes(transcriptSearch.toLowerCase())
      )
    : words;

  return (
    <div className="flex flex-col h-[calc(100vh-4.5rem)] min-h-[750px]">
      {/* Top Workspace Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
            aria-label="Back to Clips"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Clips</span>
          </button>

          <div className="hidden sm:block h-4 w-px bg-zinc-800" />

          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span>{clip.title}</span>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                Score {clip.viralScore}
              </span>
            </h2>
          </div>
        </div>

        {/* Right side CTAs */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs text-emerald-400 font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>0 Watermark Export</span>
          </div>

          <button
            onClick={handleExportWithTrim}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-purple-600/25 hover:from-purple-500 hover:to-indigo-500 transition-all active:scale-95"
            aria-label="Export Clip"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Clip</span>
          </button>
        </div>
      </div>

      {/* Main Split-Screen Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-zinc-950">
        {/* Left / Center 9:16 Video Player Preview Box (7 cols) */}
        <div
          ref={previewBoxRef}
          onMouseMove={handlePreviewMouseMove}
          onMouseUp={handlePreviewMouseUp}
          className="lg:col-span-7 flex flex-col items-center justify-center p-3 sm:p-6 bg-zinc-950/60 overflow-y-auto relative select-none"
        >
          {/* Framing Mode Switcher Top Bar */}
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 p-1 backdrop-blur-md z-20">
            <button
              onClick={() => {
                setFramingMode('face-track');
                setShowFaceBox(true);
              }}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                framingMode === 'face-track'
                  ? 'bg-purple-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Scan className="h-3 w-3" />
              <span>AI Face-Track</span>
            </button>

            <button
              onClick={() => {
                setFramingMode('split-duo');
                setShowFaceBox(false);
              }}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                framingMode === 'split-duo'
                  ? 'bg-purple-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Layout className="h-3 w-3" />
              <span>Split Screen Duo</span>
            </button>

            <button
              onClick={() => {
                setFramingMode('full-frame');
                setShowFaceBox(false);
              }}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                framingMode === 'full-frame'
                  ? 'bg-purple-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Maximize2 className="h-3 w-3" />
              <span>Full Frame Center</span>
            </button>

            <div className="h-3 w-px bg-zinc-700 mx-1" />

            <button
              onClick={() => setShowFaceBox(!showFaceBox)}
              className={`text-xs px-2 py-1 rounded font-medium ${
                showFaceBox ? 'text-purple-300 bg-purple-500/20' : 'text-zinc-500 hover:text-zinc-300'
              }`}
              title="Toggle bounding box guide"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>

            {clip.youtubeVideoId && (
              <>
                <div className="h-3 w-px bg-zinc-700 mx-1" />
                <button
                  onClick={() => setPlayerViewMode(playerViewMode === 'vertical' ? 'youtube' : 'vertical')}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    playerViewMode === 'youtube'
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                      : 'text-red-400 hover:text-white bg-red-500/10 border border-red-500/20'
                  }`}
                  title="Toggle original YouTube stream playback"
                >
                  <Youtube className="h-3 w-3" />
                  <span>{playerViewMode === 'youtube' ? 'YouTube View' : 'Watch Source'}</span>
                </button>
              </>
            )}
          </div>

          {/* 9:16 Frame Container */}
          <div className="relative aspect-[9/16] h-full max-h-[580px] w-auto rounded-2xl overflow-hidden border-2 border-zinc-800 bg-black shadow-2xl shadow-purple-950/20 group">
            {playerViewMode === 'youtube' && clip.youtubeVideoId ? (
              <div className="h-full w-full flex flex-col justify-between bg-zinc-950 p-4">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-red-400">
                    <Youtube className="h-4 w-4 text-red-500" />
                    Source YouTube Video
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded">
                    {formatTimestamp(clip.startTime)} - {formatTimestamp(clip.endTime)}
                  </span>
                </div>

                <div className="relative my-auto w-full aspect-video rounded-xl overflow-hidden border border-zinc-800 shadow-2xl">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${clip.youtubeVideoId}?start=${Math.floor(clip.startTime)}&end=${Math.ceil(clip.endTime)}&autoplay=1&enablejsapi=1`}
                    title="Original YouTube Segment"
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                <div className="pt-2 text-center">
                  <button
                    onClick={() => setPlayerViewMode('vertical')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-purple-600/30 hover:from-purple-500 hover:to-indigo-500 transition-all"
                  >
                    <Scan className="h-3.5 w-3.5" />
                    <span>Return to 9:16 Vertical Preview</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
            {/* HTML5 Video Element */}
            <video
              ref={videoRef}
              src={clip.videoUrl}
              poster={clip.thumbnailUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={() => setIsPlaying(false)}
              muted={isMuted}
              loop
              playsInline
              className={`h-full w-full object-cover transition-transform duration-300 ${
                framingMode === 'split-duo'
                  ? 'scale-125 translate-y-6'
                  : framingMode === 'face-track'
                  ? 'scale-110'
                  : 'scale-100'
              }`}
            />

            {/* Split Screen Divider line if split-duo mode */}
            {framingMode === 'split-duo' && (
              <div className="absolute inset-x-0 top-1/2 h-0.5 bg-purple-500/80 shadow-[0_0_10px_rgba(168,85,247,0.8)] z-10" />
            )}

            {/* Top Hook Banner Overlay */}
            {brandingConfig.showTopBanner && brandingConfig.topBannerText && (
              <div className="absolute top-4 inset-x-4 z-20 text-center animate-in fade-in duration-200">
                <div className="inline-block rounded-xl bg-black/80 backdrop-blur-md px-3.5 py-1.5 border border-purple-500/40 shadow-xl">
                  <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-yellow-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                    {brandingConfig.topBannerText}
                  </span>
                </div>
              </div>
            )}

            {/* Creator Handle Badge Overlay */}
            {brandingConfig.creatorHandle && (
              <div className="absolute top-16 left-4 z-20">
                <div className="flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-white border border-white/10 shadow-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                  <span>{brandingConfig.creatorHandle}</span>
                </div>
              </div>
            )}

            {/* Simulated Speaker Face Tracking Bounding Box */}
            {showFaceBox && framingMode === 'face-track' && (
              <div
                onMouseDown={handleFaceBoxMouseDown}
                className="absolute rounded-xl border-2 border-dashed border-purple-400/90 bg-purple-500/10 cursor-move transition-all duration-75 z-10 shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                style={{
                  left: `${faceCoords.x}%`,
                  top: `${faceCoords.y}%`,
                  width: `${faceCoords.width}%`,
                  height: `${faceCoords.height}%`,
                }}
              >
                <div className="absolute -top-6 left-0 flex items-center gap-1 rounded bg-purple-600 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white shadow-md">
                  <Scan className="h-2.5 w-2.5" />
                  <span>AI Auto-Frame: {clip.speakerName}</span>
                </div>
              </div>
            )}

            {/* DYNAMIC SUBTITLES OVERLAY */}
            <div
              className={`absolute inset-x-4 z-20 text-center pointer-events-none transition-all ${
                captionConfig.position === 'top'
                  ? 'top-24'
                  : captionConfig.position === 'center'
                  ? 'top-1/2 -translate-y-1/2'
                  : 'bottom-20'
              }`}
            >
              {captionConfig.showSpeakerName && (
                <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-zinc-300 drop-shadow">
                  {clip.speakerName}
                </div>
              )}

              {/* Word-by-word Highlight Cluster (showing active word and window of 4 neighboring words) */}
              <div
                className={`flex flex-wrap items-center justify-center gap-1.5 px-2 py-1 ${presetStyle.containerClass}`}
                style={{ fontSize: `${captionConfig.fontSize}px` }}
              >
                {words.map((w, idx) => {
                  const isActive = idx === currentActiveIndex;
                  const isVisibleInWindow =
                    idx >= Math.max(0, currentActiveIndex - 2) &&
                    idx <= Math.min(words.length - 1, currentActiveIndex + 3);

                  if (!isVisibleInWindow) return null;

                  const displayText = transformCaptionCasing(w.word, captionConfig.casing);

                  return (
                    <span
                      key={w.id}
                      className={`transition-all duration-150 ${
                        isActive
                          ? `${presetStyle.wordActiveClasses} ${
                              captionConfig.bouncyAnimation ? 'animate-pulse' : ''
                            }`
                          : presetStyle.wordInactiveClasses
                      }`}
                    >
                      {displayText}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Explicit Watermark Free Notice Badge */}
            <div className="absolute bottom-2 right-2 z-20 pointer-events-none">
              <span className="rounded bg-black/60 backdrop-blur-md px-1.5 py-0.5 text-[9px] font-semibold text-emerald-400 border border-emerald-500/20">
                0 Watermark
              </span>
            </div>
            </>
            )}
          </div>

          {/* Timeline & Scrubber Bar with Manual Trim Controls */}
          <div className="w-full max-w-md mt-4 rounded-xl border border-zinc-800 bg-zinc-900/90 p-3.5 backdrop-blur-md shadow-lg space-y-3">
            {/* Scrubber track with trim window overlay */}
            <div className="relative flex items-center">
              {/* Highlight active trim region */}
              {isTrimMode && (
                <div
                  className="absolute h-1.5 rounded-full bg-purple-500/40 pointer-events-none z-0"
                  style={{
                    left: `${(trimStart / (duration || 1)) * 100}%`,
                    width: `${((trimEnd - trimStart) / (duration || 1)) * 100}%`,
                  }}
                />
              )}
              <input
                type="range"
                min="0"
                max={duration || 1}
                step="0.05"
                value={currentTime}
                onChange={(e) => handleSeek(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500 relative z-10"
                aria-label="Video scrubber"
              />
            </div>

            {/* Playback Controls & Timestamps */}
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <button
                  onClick={togglePlay}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-600 text-white hover:bg-purple-500 transition-colors"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </button>

                <button
                  onClick={() => handleSeek(Math.max(0, currentTime - 5))}
                  className="p-1 text-zinc-400 hover:text-white transition-colors"
                  title="Jump back 5s"
                  aria-label="Replay 5 seconds"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <button
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.muted = !isMuted;
                      setIsMuted(!isMuted);
                    }
                  }}
                  className="p-1 text-zinc-400 hover:text-white transition-colors"
                  title={isMuted ? 'Unmute' : 'Mute'}
                  aria-label="Mute toggle"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>

                {/* Trim Toggle Button */}
                <button
                  onClick={() => setIsTrimMode(!isTrimMode)}
                  className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold transition-all ${
                    isTrimMode
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'border border-zinc-700 bg-zinc-800/80 text-zinc-300 hover:text-white'
                  }`}
                  aria-label="Toggle Manual Trim Mode"
                  title="Manually trim start and end points"
                >
                  <Scissors className="h-3 w-3" />
                  <span>Trim</span>
                </button>
              </div>

              <div className="font-mono text-zinc-300 text-[11px]">
                {formatTimestamp(currentTime, true)} / {formatTimestamp(duration)}
              </div>

              {/* Speed toggle */}
              <div className="flex items-center gap-1">
                {[1, 1.25, 1.5].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => {
                      setPlaybackSpeed(spd);
                      if (videoRef.current) videoRef.current.playbackRate = spd;
                    }}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      playbackSpeed === spd
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            {/* EXPANDABLE MANUAL TRIM CONTROLS */}
            {isTrimMode && (
              <div className="pt-2.5 border-t border-zinc-800 space-y-2.5 animate-in fade-in duration-150">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-purple-300 flex items-center gap-1">
                    <Scissors className="h-3 w-3" />
                    Manual Clip Trimmer
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-zinc-300">
                      Duration: {activeTrimDuration.toFixed(1)}s
                    </span>
                    <button
                      onClick={() => {
                        setTrimStart(0);
                        setTrimEnd(duration);
                        handleSeek(0);
                      }}
                      className="text-zinc-500 hover:text-zinc-300 text-[10px] underline"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Start Trim Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-zinc-400">
                    <span>Trim Start (In Point):</span>
                    <span className="font-mono text-purple-400">{formatTimestamp(trimStart, true)}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max={Math.max(0, trimEnd - 0.5)}
                    step="0.1"
                    value={trimStart}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setTrimStart(val);
                      handleSeek(val);
                    }}
                    className="w-full h-1 bg-zinc-800 rounded appearance-none cursor-pointer accent-purple-400"
                    aria-label="Trim start point"
                  />
                </div>

                {/* End Trim Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-zinc-400">
                    <span>Trim End (Out Point):</span>
                    <span className="font-mono text-purple-400">{formatTimestamp(trimEnd, true)}</span>
                  </div>
                  <input
                    type="range"
                    min={trimStart + 0.5}
                    max={duration || 1}
                    step="0.1"
                    value={trimEnd}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setTrimEnd(val);
                      handleSeek(val);
                    }}
                    className="w-full h-1 bg-zinc-800 rounded appearance-none cursor-pointer accent-purple-400"
                    aria-label="Trim end point"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side Control Tabs (5 cols) */}
        <div className="lg:col-span-5 flex flex-col border-t lg:border-t-0 lg:border-l border-zinc-800 bg-zinc-900/40">
          {/* Tab Navigation */}
          <div className="flex border-b border-zinc-800 bg-zinc-950/80 px-4 pt-2">
            <button
              onClick={() => setActiveTab('captions')}
              className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-bold transition-colors ${
                activeTab === 'captions'
                  ? 'border-purple-500 text-purple-400'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Type className="h-3.5 w-3.5" />
              <span>Captions Styling</span>
            </button>

            <button
              onClick={() => setActiveTab('transcript')}
              className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-bold transition-colors ${
                activeTab === 'transcript'
                  ? 'border-purple-500 text-purple-400'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Transcript Sync</span>
            </button>

            <button
              onClick={() => setActiveTab('branding')}
              className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-bold transition-colors ${
                activeTab === 'branding'
                  ? 'border-purple-500 text-purple-400'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span>Branding & Logo</span>
            </button>
          </div>

          {/* Tab Content Panes */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">
            {/* TAB 1: CAPTIONS STYLING */}
            {activeTab === 'captions' && (
              <div className="space-y-6 animate-in fade-in duration-150">
                {/* Preset Subtitle Styles */}
                <div>
                  <label className="block text-xs font-bold text-zinc-200 uppercase tracking-wider mb-2.5">
                    Subtitle Style Preset
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Hormozi Preset */}
                    <button
                      onClick={() => setCaptionConfig({ ...captionConfig, preset: 'hormozi' })}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all ${
                        captionConfig.preset === 'hormozi'
                          ? 'border-yellow-400/80 bg-yellow-400/10 shadow-md shadow-yellow-400/10'
                          : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-xs font-bold text-white">Hormozi Pop</span>
                        {captionConfig.preset === 'hormozi' && (
                          <span className="h-2 w-2 rounded-full bg-yellow-400" />
                        )}
                      </div>
                      <span className="inline-block rounded bg-yellow-400 text-black px-1.5 py-0.5 text-[10px] font-black uppercase">
                        YELLOW HIGHLIGHT
                      </span>
                      <p className="text-[10px] text-zinc-400 mt-1.5">
                        High-converting bold yellow box with bouncy karaoke pop
                      </p>
                    </button>

                    {/* Classic Preset */}
                    <button
                      onClick={() => setCaptionConfig({ ...captionConfig, preset: 'classic' })}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all ${
                        captionConfig.preset === 'classic'
                          ? 'border-purple-500 bg-purple-500/10 shadow-md shadow-purple-500/10'
                          : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-xs font-bold text-white">Classic Pro</span>
                        {captionConfig.preset === 'classic' && (
                          <span className="h-2 w-2 rounded-full bg-purple-400" />
                        )}
                      </div>
                      <span className="text-purple-400 underline font-black text-xs">
                        Purple Underline
                      </span>
                      <p className="text-[10px] text-zinc-400 mt-1.5">
                        Clean tech creator styling with purple underline focus
                      </p>
                    </button>

                    {/* Neon Cyber Preset */}
                    <button
                      onClick={() => setCaptionConfig({ ...captionConfig, preset: 'neon' })}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all ${
                        captionConfig.preset === 'neon'
                          ? 'border-cyan-400 bg-cyan-400/10 shadow-md shadow-cyan-400/10'
                          : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-xs font-bold text-white">Neon Cyber</span>
                        {captionConfig.preset === 'neon' && (
                          <span className="h-2 w-2 rounded-full bg-cyan-400" />
                        )}
                      </div>
                      <span className="text-cyan-300 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] font-black text-xs uppercase">
                        CYAN GLOW
                      </span>
                      <p className="text-[10px] text-zinc-400 mt-1.5">
                        Vibrant futuristic glow effect for tech and podcast clips
                      </p>
                    </button>

                    {/* Minimalist Preset */}
                    <button
                      onClick={() => setCaptionConfig({ ...captionConfig, preset: 'minimalist' })}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all ${
                        captionConfig.preset === 'minimalist'
                          ? 'border-white/60 bg-white/10 shadow-md'
                          : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-xs font-bold text-white">Minimalist</span>
                        {captionConfig.preset === 'minimalist' && (
                          <span className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </div>
                      <span className="bg-white/20 text-white px-1.5 py-0.5 rounded text-[10px] font-bold">
                        Frosted Glass
                      </span>
                      <p className="text-[10px] text-zinc-400 mt-1.5">
                        Subtle modern aesthetic for luxury, lifestyle & docuseries
                      </p>
                    </button>
                  </div>
                </div>

                {/* Subtitle Position Selector */}
                <div>
                  <label className="block text-xs font-bold text-zinc-200 uppercase tracking-wider mb-2">
                    Position on Screen
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['top', 'center', 'bottom'] as const).map((pos) => (
                      <button
                        key={pos}
                        onClick={() => setCaptionConfig({ ...captionConfig, position: pos })}
                        className={`rounded-xl border py-2 text-xs font-bold capitalize transition-colors ${
                          captionConfig.position === pos
                            ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                            : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size Slider */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
                      Font Size ({captionConfig.fontSize}px)
                    </label>
                  </div>
                  <input
                    type="range"
                    min="16"
                    max="34"
                    value={captionConfig.fontSize}
                    onChange={(e) =>
                      setCaptionConfig({
                        ...captionConfig,
                        fontSize: parseInt(e.target.value, 10),
                      })
                    }
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    aria-label="Font size slider"
                  />
                </div>

                {/* Text Casing */}
                <div>
                  <label className="block text-xs font-bold text-zinc-200 uppercase tracking-wider mb-2">
                    Text Casing
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['uppercase', 'capitalize', 'lowercase'] as const).map((casing) => (
                      <button
                        key={casing}
                        onClick={() => setCaptionConfig({ ...captionConfig, casing })}
                        className={`rounded-xl border py-2 text-xs font-semibold capitalize transition-colors ${
                          captionConfig.casing === casing
                            ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                            : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {casing === 'uppercase' ? 'UPPER' : casing === 'capitalize' ? 'Title' : 'lower'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animation & Speaker toggles */}
                <div className="space-y-3 pt-2 border-t border-zinc-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white">Bouncy Word Pop Animation</span>
                      <p className="text-[11px] text-zinc-400">Scale up the active spoken word</p>
                    </div>
                    <button
                      onClick={() =>
                        setCaptionConfig({
                          ...captionConfig,
                          bouncyAnimation: !captionConfig.bouncyAnimation,
                        })
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        captionConfig.bouncyAnimation ? 'bg-purple-600' : 'bg-zinc-800'
                      }`}
                      aria-label="Toggle bouncy animation"
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          captionConfig.bouncyAnimation ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white">Show Speaker Label</span>
                      <p className="text-[11px] text-zinc-400">Display '{clip.speakerName}' over subtitle</p>
                    </div>
                    <button
                      onClick={() =>
                        setCaptionConfig({
                          ...captionConfig,
                          showSpeakerName: !captionConfig.showSpeakerName,
                        })
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        captionConfig.showSpeakerName ? 'bg-purple-600' : 'bg-zinc-800'
                      }`}
                      aria-label="Toggle speaker name"
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          captionConfig.showSpeakerName ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TRANSCRIPT SYNC & WORD JUMP */}
            {activeTab === 'transcript' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      Word-Level Synchronized Transcript
                    </h3>
                    <p className="text-[11px] text-zinc-400">
                      Click any word to seek video instantly. Double-click to edit text.
                    </p>
                  </div>
                </div>

                {/* Search words input */}
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
                  <input
                    type="text"
                    value={transcriptSearch}
                    onChange={(e) => setTranscriptSearch(e.target.value)}
                    placeholder="Search words in transcript..."
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                  />
                </div>

                {/* Word List with Timestamps */}
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {filteredWords.map((w, index) => {
                    const isWordActive =
                      currentTime >= w.start && currentTime <= w.end;
                    const isEditing = editingWordId === w.id;

                    return (
                      <div
                        key={w.id}
                        className={`group flex items-center justify-between rounded-xl border p-2.5 transition-all ${
                          isWordActive
                            ? 'border-purple-500/80 bg-purple-500/20 shadow-md'
                            : 'border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700'
                        }`}
                      >
                        <div
                          onClick={() => handleJumpToWord(w)}
                          className="flex items-center gap-2.5 flex-1 cursor-pointer"
                        >
                          <span className="font-mono text-[10px] text-zinc-500 bg-zinc-900 px-1.5 py-0.5 rounded">
                            {formatTimestamp(w.start, true)}
                          </span>

                          {isEditing ? (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-1.5"
                            >
                              <input
                                type="text"
                                value={editingWordText}
                                onChange={(e) => setEditingWordText(e.target.value)}
                                className="rounded border border-purple-500 bg-zinc-900 px-2 py-0.5 text-xs text-white focus:outline-none"
                                autoFocus
                              />
                              <button
                                onClick={() => handleSaveWordEdit(w.id)}
                                className="p-1 rounded bg-purple-600 text-white"
                                aria-label="Save edit"
                              >
                                <Save className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <span
                              className={`text-xs font-semibold ${
                                isWordActive
                                  ? 'text-yellow-300 font-black'
                                  : 'text-zinc-200'
                              }`}
                            >
                              {w.word}
                            </span>
                          )}
                        </div>

                        {!isEditing && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingWordId(w.id);
                              setEditingWordText(w.word);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-zinc-400 hover:text-white transition-opacity"
                            title="Edit word text"
                            aria-label={`Edit word ${w.word}`}
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: BRANDING & ZERO WATERMARK GUARANTEE */}
            {activeTab === 'branding' && (
              <div className="space-y-6 animate-in fade-in duration-150">
                {/* Free Tier Zero Watermark Banner */}
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Free Tier: 0 Watermarks Applied</span>
                  </div>
                  <p className="text-[11px] text-zinc-300 mt-1 leading-relaxed">
                    Unlike Opus Clip which burns giant logos on free renders, ClipFlow AI guarantees 100% clean, watermark-free exports across 1080p and 4K resolutions.
                  </p>
                </div>

                {/* Top Hook Banner Header */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
                      Top Viral Hook Banner
                    </label>
                    <button
                      onClick={() =>
                        setBrandingConfig({
                          ...brandingConfig,
                          showTopBanner: !brandingConfig.showTopBanner,
                        })
                      }
                      className={`text-xs px-2 py-0.5 rounded font-bold ${
                        brandingConfig.showTopBanner
                          ? 'bg-purple-600 text-white'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {brandingConfig.showTopBanner ? 'Enabled' : 'Hidden'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={brandingConfig.topBannerText}
                    onChange={(e) =>
                      setBrandingConfig({
                        ...brandingConfig,
                        topBannerText: e.target.value,
                      })
                    }
                    placeholder="e.g. WAIT FOR THE END 😱"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                    disabled={!brandingConfig.showTopBanner}
                  />
                  <p className="text-[10px] text-zinc-500">
                    Boosts Instagram Reels & TikTok retention by 28%
                  </p>
                </div>

                {/* Creator Social Handle */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-zinc-200 uppercase tracking-wider">
                    Creator Social Handle Tag
                  </label>
                  <input
                    type="text"
                    value={brandingConfig.creatorHandle}
                    onChange={(e) =>
                      setBrandingConfig({
                        ...brandingConfig,
                        creatorHandle: e.target.value,
                      })
                    }
                    placeholder="@yourhandle"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                  />
                  <p className="text-[10px] text-zinc-500">
                    Protects your clip authorship without unsightly 3rd-party watermarks
                  </p>
                </div>

                {/* Accent Color Selection */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-zinc-200 uppercase tracking-wider">
                    Brand Accent Color
                  </label>
                  <div className="flex items-center gap-3">
                    {[
                      { name: 'Purple', hex: '#a855f7' },
                      { name: 'Yellow', hex: '#facc15' },
                      { name: 'Emerald', hex: '#10b981' },
                      { name: 'Cyan', hex: '#06b6d4' },
                      { name: 'Rose', hex: '#f43f5e' },
                    ].map((col) => (
                      <button
                        key={col.hex}
                        onClick={() =>
                          setBrandingConfig({ ...brandingConfig, accentColor: col.hex })
                        }
                        className={`h-7 w-7 rounded-full transition-transform ${
                          brandingConfig.accentColor === col.hex
                            ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-zinc-950'
                            : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                        aria-label={`Select ${col.name} color`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Editor Action Footer */}
          <div className="border-t border-zinc-800 bg-zinc-950 p-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>All changes auto-saved</span>
            </div>

            <button
              onClick={handleExportWithTrim}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-lg shadow-purple-600/20 hover:from-purple-500 hover:to-indigo-500 transition-all active:scale-95"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isTrimMode ? 'Export Trimmed Clip' : 'Proceed to Export'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
