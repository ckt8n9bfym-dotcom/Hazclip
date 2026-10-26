import React from 'react';
import {
  CheckCircle2,
  Loader2,
  Music,
  MessageSquareText,
  Sparkles,
  ScanFace,
  Youtube,
  Radio,
  Brain,
} from 'lucide-react';

export interface PipelineStep {
  id: number;
  name: string;
  detail: string;
  icon: React.ElementType;
}

const STEPS: PipelineStep[] = [
  {
    id: 1,
    name: 'Resolving YouTube Video Stream...',
    detail: 'Fetching oEmbed metadata, author details, and 48kHz audio track',
    icon: Music,
  },
  {
    id: 2,
    name: 'Extracting Speech & Transcripts...',
    detail: 'Parsing official timed captions and generating word-level alignments',
    icon: MessageSquareText,
  },
  {
    id: 3,
    name: 'Gemini AI Viral Hook Curation...',
    detail: 'Analyzing retention curves, emotional punches & scroll-stopping 3-word openers',
    icon: Brain,
  },
  {
    id: 4,
    name: 'Smart 9:16 Face-Tracking & Subtitles...',
    detail: 'Calculating active speaker bounding boxes and animated karaoke captions',
    icon: ScanFace,
  },
];

interface ProcessingTrackerProps {
  currentStep: number; // 1 to 4
  progress: number; // 0 to 100
  statusMessage?: string;
  videoTitle?: string;
  videoChannel?: string;
  videoThumbnail?: string;
  isRealYouTube?: boolean;
}

export const ProcessingTracker: React.FC<ProcessingTrackerProps> = ({
  currentStep,
  progress,
  statusMessage,
  videoTitle,
  videoChannel,
  videoThumbnail,
  isRealYouTube = false,
}) => {
  return (
    <div className="w-full rounded-2xl border border-purple-500/30 bg-zinc-900/90 p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-purple-950/40 animate-in fade-in zoom-in-95 duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="flex items-start gap-4">
          {videoThumbnail ? (
            <div className="relative hidden sm:block h-16 w-24 rounded-lg overflow-hidden border border-zinc-700 flex-shrink-0">
              <img src={videoThumbnail} alt="Thumbnail" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <Youtube className="h-5 w-5 text-red-500 drop-shadow" />
              </div>
            </div>
          ) : (
            <span className="relative flex h-3 w-3 mt-1.5 flex-shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
            </span>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white tracking-tight">
                {videoTitle ? `Slicing: ${videoTitle}` : 'AI Slicing Engine In Progress'}
              </h3>
              {isRealYouTube && (
                <span className="inline-flex items-center gap-1 rounded bg-red-500/10 border border-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400 uppercase tracking-wide">
                  <Youtube className="h-3 w-3 text-red-500" />
                  Real YouTube
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              {statusMessage ||
                'Extracting real video transcript and executing Gemini AI viral curation...'}
            </p>
            {videoChannel && (
              <p className="text-[11px] text-purple-400/90 font-medium mt-0.5">
                Channel: {videoChannel} • Powered by Gemini 3.8 Flash & Whisper STT
              </p>
            )}
          </div>
        </div>

        <div className="flex items-baseline gap-2 self-start sm:self-auto flex-shrink-0">
          <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-300">
            {Math.round(progress)}%
          </span>
          <span className="text-xs text-zinc-500 font-medium">Completed</span>
        </div>
      </div>

      {/* Main Progress Bar */}
      <div className="mt-6">
        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-violet-400 transition-all duration-300 ease-out shadow-[0_0_12px_rgba(168,85,247,0.5)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* 4 Pipeline Steps */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isDone = currentStep > step.id;
          const isActive = currentStep === step.id;
          const isPending = currentStep < step.id;

          return (
            <div
              key={step.id}
              className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all duration-300 ${
                isActive
                  ? 'border-purple-500/60 bg-purple-500/10 shadow-lg shadow-purple-500/10'
                  : isDone
                  ? 'border-emerald-500/30 bg-zinc-900/60'
                  : 'border-zinc-800/60 bg-zinc-950/40 opacity-50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                    isActive
                      ? 'border-purple-500/40 bg-purple-500/20 text-purple-300'
                      : isDone
                      ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-400'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-500'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>

                <div>
                  {isDone && (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Done</span>
                    </span>
                  )}
                  {isActive && (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-purple-400 animate-pulse">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Analyzing...</span>
                    </span>
                  )}
                  {isPending && (
                    <span className="text-[11px] font-semibold text-zinc-600">
                      Step {step.id}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <h4
                  className={`text-xs font-bold ${
                    isActive
                      ? 'text-white'
                      : isDone
                      ? 'text-zinc-200'
                      : 'text-zinc-500'
                  }`}
                >
                  {step.name}
                </h4>
                <p className="mt-1 text-[11px] text-zinc-400 line-clamp-2">
                  {step.detail}
                </p>
              </div>

              {isActive && (
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-b-xl" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
