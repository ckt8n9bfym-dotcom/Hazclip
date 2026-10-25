import React from 'react';
import { CheckCircle2, Loader2, Music, MessageSquareText, Sparkles, ScanFace } from 'lucide-react';

export interface PipelineStep {
  id: number;
  name: string;
  detail: string;
  icon: React.ElementType;
}

const STEPS: PipelineStep[] = [
  {
    id: 1,
    name: 'Extracting Audio track...',
    detail: '48kHz lossless stream isolated for vocal isolation & noise suppression',
    icon: Music,
  },
  {
    id: 2,
    name: 'Running Whisper Speech-to-Text...',
    detail: 'Generating word-level accurate timestamps & punctuation alignment',
    icon: MessageSquareText,
  },
  {
    id: 3,
    name: 'AI Curation & Viral Hook Detection (Argon / GPT-4)...',
    detail: 'Scoring emotional punch, retention spikes & contrarian opening hooks',
    icon: Sparkles,
  },
  {
    id: 4,
    name: 'Smart Face Tracking & Crop Calculation...',
    detail: 'Computing 9:16 vertical bounding boxes with active speaker framing',
    icon: ScanFace,
  },
];

interface ProcessingTrackerProps {
  currentStep: number; // 1 to 4
  progress: number; // 0 to 100
  statusMessage?: string;
}

export const ProcessingTracker: React.FC<ProcessingTrackerProps> = ({
  currentStep,
  progress,
  statusMessage,
}) => {
  return (
    <div className="w-full rounded-2xl border border-purple-500/30 bg-zinc-900/90 p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-purple-950/40 animate-in fade-in zoom-in-95 duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
            </span>
            <h3 className="text-lg font-bold text-white tracking-tight">
              AI Slicing Engine In Progress
            </h3>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            {statusMessage || 'Analyzing video structure and auto-detecting viral short segments...'}
          </p>
        </div>

        <div className="flex items-baseline gap-2 self-start sm:self-auto">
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
                  : 'border-zinc-800/60 bg-zinc-950/40 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                    isActive
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                      : isDone
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-zinc-800 text-zinc-500'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>

                <div>
                  {isDone && (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </span>
                  )}
                  {isActive && (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-purple-400">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Active
                    </span>
                  )}
                  {isPending && (
                    <span className="text-[11px] font-medium text-zinc-500">
                      Queued
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h4
                  className={`text-xs font-bold leading-tight ${
                    isActive ? 'text-white' : isDone ? 'text-zinc-200' : 'text-zinc-400'
                  }`}
                >
                  Step {step.id}: {step.name}
                </h4>
                <p className="mt-1 text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                  {step.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
