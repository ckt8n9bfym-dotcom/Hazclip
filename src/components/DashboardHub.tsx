import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Link2,
  Sparkles,
  Zap,
  Check,
  FileVideo,
  Layers,
  Youtube,
  AlertCircle,
  Loader2,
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

const SAMPLE_YOUTUBE_LINKS = [
  {
    label: 'Rick Astley - Never Gonna Give You Up',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    tag: 'Official Video / Captions',
  },
  {
    label: 'Steve Jobs - Stanford 2005 Speech',
    url: 'https://www.youtube.com/watch?v=UF8uR6Z6KLc',
    tag: 'Classic Keynote',
  },
  {
    label: 'Alex Hormozi - High Ticket Scaling',
    url: 'https://www.youtube.com/watch?v=1-SJGQ2HLp8',
    tag: 'Business Podcast',
  },
  {
    label: 'Veritasium - The Future of AI',
    url: 'https://www.youtube.com/watch?v=aircAruvnKk',
    tag: 'Tech Science',
  },
];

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

  const isYouTubeUrl =
    Boolean(urlInput.trim()) &&
    Boolean(
      urlInput.match(
        /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts|live)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
      ) || /^[a-zA-Z0-9_-]{11}$/.test(urlInput.trim())
    );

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
    const cleanUrl = urlInput.trim();
    if (!cleanUrl) {
      setUrlError('Please paste a YouTube URL (e.g. https://www.youtube.com/watch?v=...)');
      return;
    }

    setUrlError('');

    onStartProcessing({
      type: 'youtube',
      title: 'YouTube Stream',
      url: cleanUrl,
    });
  };

  const handleQuickPaste = (sampleUrl: string) => {
    setUrlInput(sampleUrl);
    setUrlError('');
    onStartProcessing({
      type: 'youtube',
      title: 'YouTube Stream',
      url: sampleUrl,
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
          Paste any YouTube URL or drop a video file. Real transcripts are extracted, analyzed by
          Gemini AI to detect viral hooks, and auto-cropped to 9:16 vertical clips with{' '}
          <strong className="text-emerald-400">ZERO watermarks</strong>.
        </p>

        {/* Feature Pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-zinc-400">
          <div className="flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-800 rounded-md px-2.5 py-1">
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span>0 Watermarks Ever</span>
          </div>
          <div className="flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-800 rounded-md px-2.5 py-1">
            <Check className="h-3.5 w-3.5 text-purple-400" />
            <span>Real YouTube Transcripts</span>
          </div>
          <div className="flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-800 rounded-md px-2.5 py-1">
            <Check className="h-3.5 w-3.5 text-indigo-400" />
            <span>Gemini AI Viral Scoring</span>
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
            <div className="flex items-center justify-between">
              <label htmlFor="video-url-input" className="block text-xs font-semibold text-zinc-300">
                Paste YouTube Video or Shorts URL
              </label>
              {isYouTubeUrl && (
                <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                  <Check className="h-3 w-3" /> Valid YouTube Video detected
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <Youtube className={`h-4 w-4 ${isYouTubeUrl ? 'text-red-500' : 'text-zinc-500'}`} />
                </div>
                <input
                  id="video-url-input"
                  type="text"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (urlError) setUrlError('');
                  }}
                  placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ or youtu.be/..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 pl-10 pr-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors"
                  disabled={isProcessing}
                />
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-purple-600/20 hover:from-purple-500 hover:to-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap active:scale-95"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-purple-200" />
                    <span>Processing with AI...</span>
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 text-yellow-300" />
                    <span>Get Viral Clips</span>
                  </>
                )}
              </button>
            </div>

            {urlError && (
              <div className="flex items-center gap-1.5 text-xs text-rose-400 pt-1">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{urlError}</span>
              </div>
            )}

            {/* Quick Test Links */}
            <div className="pt-2">
              <span className="text-[11px] font-medium text-zinc-500 mr-2">Try Real YouTube Links:</span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {SAMPLE_YOUTUBE_LINKS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleQuickPaste(sample.url)}
                    className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-1 text-xs text-zinc-400 hover:border-purple-500/50 hover:bg-purple-500/10 hover:text-white transition-all disabled:opacity-50"
                  >
                    <Youtube className="h-3 w-3 text-red-400" />
                    <span className="font-medium truncate max-w-[170px] sm:max-w-none">{sample.label}</span>
                    <span className="text-[10px] text-purple-400/80 bg-purple-500/10 px-1 rounded">
                      {sample.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>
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

        {/* Pre-loaded Sample Projects switcher */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white">Pre-Loaded Masterclass Demonstrations</h3>
            </div>
            <span className="text-xs text-zinc-500">Explore instant 9:16 clips without waiting</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SAMPLE_PROJECTS.map((proj) => (
              <div
                key={proj.id}
                onClick={() => onSelectExistingPreset(proj)}
                className="group cursor-pointer rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 hover:border-purple-500/50 hover:bg-zinc-900/80 transition-all flex items-center gap-3.5"
              >
                <img
                  src={proj.thumbnail}
                  alt={proj.title}
                  className="h-14 w-20 rounded-lg object-cover border border-zinc-800 group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                    <span className="font-semibold text-purple-400">{proj.channel}</span>
                    <span>•</span>
                    <span>{proj.clips.length} Clips ready</span>
                  </div>
                  <h4 className="text-xs font-bold text-white truncate mt-0.5 group-hover:text-purple-300 transition-colors">
                    {proj.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-1.5 text-[10px] text-zinc-500">
                    <span className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 font-semibold">
                      0 Watermark
                    </span>
                    <span>Avg Viral Score: 92</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
