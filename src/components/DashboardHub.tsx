import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Link2,
  Sparkles,
  Play,
  Film,
  Zap,
  ShieldCheck,
  Check,
  Clock,
  ArrowRight,
  FileVideo,
  Layers,
} from 'lucide-react';
import { SAMPLE_PROJECTS, ProjectSource } from '../data/mockProjects';

interface DashboardHubProps {
  onStartProcessing: (videoSource: {
    type: 'upload' | 'youtube' | 'preset';
    title: string;
    url?: string;
    file?: File;
    preset?: ProjectSource;
  }) => void;
  isProcessing: boolean;
  onSelectExistingPreset: (preset: ProjectSource) => void;
}

export const DashboardHub: React.FC<DashboardHubProps> = ({
  onStartProcessing,
  isProcessing,
  onSelectExistingPreset,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [urlError, setUrlError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/') || file.name.match(/\.(mp4|mov|mkv|webm)$/i)) {
        setSelectedFile(file);
        handleUploadStart(file);
      } else {
        alert('Please upload a video file (.mp4, .mov, or .webm)');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      handleUploadStart(file);
    }
  };

  const handleUploadStart = (file: File) => {
    onStartProcessing({
      type: 'upload',
      title: file.name.replace(/\.[^/.]+$/, ''),
      file: file,
    });
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      setUrlError('Please paste a valid video URL');
      return;
    }
    setUrlError('');

    // Determine sample mapping or generic YouTube URL
    const isHormozi = urlInput.toLowerCase().includes('hormozi') || urlInput.includes('100m');
    const isAi = urlInput.toLowerCase().includes('ai') || urlInput.toLowerCase().includes('ilya') || urlInput.toLowerCase().includes('lex');

    let matchedPreset = SAMPLE_PROJECTS[0];
    if (isAi) {
      matchedPreset = SAMPLE_PROJECTS[1];
    }

    onStartProcessing({
      type: 'youtube',
      title: urlInput.includes('youtube')
        ? 'AI Breakdown: Repurposed Long-Form Stream'
        : matchedPreset.title,
      url: urlInput,
      preset: matchedPreset,
    });
  };

  return (
    <div className="space-y-10">
      {/* Hero Value Proposition */}
      <div className="text-center max-w-3xl mx-auto space-y-3 pt-4 sm:pt-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-1 text-xs font-semibold text-purple-300">
          <Sparkles className="h-3.5 w-3.5 text-purple-400" />
          <span>The #1 Free, Watermark-Free Opus Clip Alternative</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
          Turn 1 Long Video Into{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-violet-400">
            10 Viral 9:16 Shorts
          </span>
        </h1>

        <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto">
          Auto-crop face-tracking, AI-curated viral hooks, and dynamic karaoke subtitles.
          Export crisp 1080p and 4K clips with <strong className="text-emerald-400">ZERO watermarks</strong>.
        </p>

        {/* Feature Pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-zinc-400">
          <div className="flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-800 rounded-md px-2.5 py-1">
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span>0 Watermarks Ever</span>
          </div>
          <div className="flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-800 rounded-md px-2.5 py-1">
            <Check className="h-3.5 w-3.5 text-purple-400" />
            <span>AI Face Tracking 9:16</span>
          </div>
          <div className="flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-800 rounded-md px-2.5 py-1">
            <Check className="h-3.5 w-3.5 text-indigo-400" />
            <span>Hormozi Bouncy Captions</span>
          </div>
          <div className="flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-800 rounded-md px-2.5 py-1">
            <Check className="h-3.5 w-3.5 text-cyan-400" />
            <span>Up to 4K Ultra HD</span>
          </div>
        </div>
      </div>

      {/* Main Dual Ingestion Box */}
      <div className="max-w-4xl mx-auto">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-6 backdrop-blur-xl shadow-2xl">
          {/* YouTube / Link input */}
          <form onSubmit={handleUrlSubmit} className="space-y-4">
            <label htmlFor="video-url-input" className="block text-xs font-semibold text-zinc-300">
              Paste Video URL (YouTube, Vimeo, Podcast Link)
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <Link2 className="h-4 w-4" />
                </div>
                <input
                  id="video-url-input"
                  type="url"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (urlError) setUrlError('');
                  }}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 pl-10 pr-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors"
                  disabled={isProcessing}
                />
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-purple-600/20 hover:from-purple-500 hover:to-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap active:scale-95"
              >
                <Zap className="h-4 w-4 text-yellow-300" />
                <span>Get Viral Clips</span>
              </button>
            </div>
            {urlError && <p className="text-xs text-rose-400">{urlError}</p>}
          </form>

          {/* Divider */}
          <div className="relative my-6 flex items-center">
            <div className="flex-grow border-t border-zinc-800" />
            <span className="flex-shrink mx-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Or Upload Video File
            </span>
            <div className="flex-grow border-t border-zinc-800" />
          </div>

          {/* Drag & Drop Upload Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all ${
              isDragging
                ? 'border-purple-500 bg-purple-500/10'
                : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-950/40'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/60 border border-zinc-700/60 text-purple-400 mb-3 group-hover:scale-105 transition-transform">
              <UploadCloud className="h-7 w-7 text-purple-400" />
            </div>

            <h3 className="text-sm font-bold text-white">
              Drop your long video here or <span className="text-purple-400 underline">browse files</span>
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              Supports MP4, MOV, WEBM up to 4GB • Auto-face framing & Whisper AI transcribing
            </p>
          </div>
        </div>
      </div>

      {/* Pre-loaded Sample Projects for Instant Testing */}
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Film className="h-4 w-4 text-purple-400" />
              <span>Or Explore Pre-Generated Viral Projects</span>
            </h3>
            <p className="text-xs text-zinc-400">
              Instant access with full 9:16 vertical clips, word-synced transcripts, and face tracking ready to edit
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SAMPLE_PROJECTS.map((proj) => (
            <div
              key={proj.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition-all hover:border-purple-500/50 hover:bg-zinc-900/90 hover:shadow-xl hover:shadow-purple-950/30"
            >
              <div className="flex gap-4">
                <div className="relative h-20 w-32 flex-shrink-0 overflow-hidden rounded-lg bg-zinc-800">
                  <img
                    src={proj.thumbnail}
                    alt={proj.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[10px] font-medium text-white flex items-center gap-1">
                    <Clock className="h-2.5 w-2.5" />
                    <span>62 min</span>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <span className="inline-block rounded bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold text-purple-300 border border-purple-500/20 mb-1">
                    {proj.clips.length} Viral Shorts Ready
                  </span>
                  <h4 className="text-xs font-bold text-white line-clamp-2 group-hover:text-purple-300 transition-colors">
                    {proj.title}
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-1">{proj.channel}</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Avg Viral Score: 93/100</span>
                </div>

                <button
                  onClick={() => onSelectExistingPreset(proj)}
                  className="flex items-center gap-1 text-xs font-bold text-purple-400 hover:text-purple-300 transition-colors"
                  aria-label={`Open ${proj.title} project`}
                >
                  <span>View Clips</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
