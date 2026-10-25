import React from 'react';
import { X, Check, ShieldCheck, Flame, Zap, AlertCircle } from 'lucide-react';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ComparisonModal: React.FC<ComparisonModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const comparisonRows = [
    {
      feature: 'Free Tier Watermark',
      opus: 'Huge visible watermark burned into center',
      clipflow: 'ZERO watermarks (100% clean video)',
      winner: 'clipflow',
    },
    {
      feature: 'Maximum Export Resolution',
      opus: 'Capped at 720p on free tier',
      clipflow: '1080p Full HD & 4K Ultra HD',
      winner: 'clipflow',
    },
    {
      feature: 'Monthly Cost',
      opus: '$29.00 / month (or $19/mo billed yearly)',
      clipflow: '$0.00 / month (100% Free Forever)',
      winner: 'clipflow',
    },
    {
      feature: 'Export Time Limits',
      opus: 'Strict 60-90 minutes / month',
      clipflow: 'Unlimited clip generation',
      winner: 'clipflow',
    },
    {
      feature: 'AI Face-Tracking & 9:16 Auto-Frame',
      opus: 'Supported',
      clipflow: 'Supported with interactive bounding box',
      winner: 'tie',
    },
    {
      feature: 'Dynamic Hormozi Subtitles',
      opus: 'Supported',
      clipflow: 'Supported + 4 customizable presets',
      winner: 'clipflow',
    },
    {
      feature: 'Custom Top Hook Banner & Social Tags',
      opus: 'Locked behind Pro tier',
      clipflow: 'Fully unlocked for everyone',
      winner: 'clipflow',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-7 shadow-2xl shadow-purple-950/60 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          aria-label="Close comparison modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="text-center max-w-md mx-auto mb-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-400 mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>The Transparent Breakdown</span>
          </div>
          <h3 className="text-xl font-black text-white tracking-tight">
            ClipFlow AI vs. Opus Clip
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Why pay $348/year for basic video clipping when you can do it completely free with zero watermarks?
          </p>
        </div>

        {/* Comparison Table */}
        <div className="rounded-xl border border-zinc-800 overflow-hidden">
          <div className="grid grid-cols-12 bg-zinc-900/80 p-3 text-xs font-bold border-b border-zinc-800">
            <div className="col-span-5 text-zinc-300">Feature</div>
            <div className="col-span-3 text-zinc-400">Opus Clip</div>
            <div className="col-span-4 text-purple-400 flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-yellow-400" />
              <span>ClipFlow AI</span>
            </div>
          </div>

          <div className="divide-y divide-zinc-800/80">
            {comparisonRows.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 p-3 text-xs items-center hover:bg-zinc-900/40 transition-colors"
              >
                <div className="col-span-5 font-semibold text-zinc-200 pr-2">
                  {row.feature}
                </div>
                <div className="col-span-3 text-zinc-400 text-[11px] pr-2">
                  {row.opus}
                </div>
                <div className="col-span-4 text-emerald-400 font-bold text-[11px] flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 flex-shrink-0 text-emerald-400" />
                  <span>{row.clipflow}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Why is it free note */}
        <div className="mt-5 rounded-xl border border-purple-500/20 bg-purple-500/5 p-4 text-xs text-zinc-400 leading-relaxed">
          <strong className="text-purple-300 font-bold block mb-1">
            How is ClipFlow AI free with zero watermarks?
          </strong>
          We utilize efficient open-source transcription models and client-side high-performance video processing shaders instead of heavy cloud render farms. Creators get fast, studio-grade results without monthly paywalls.
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-purple-600 py-2.5 text-xs font-bold text-white hover:bg-purple-500 transition-colors"
        >
          Got It, Let's Repurpose Videos
        </button>
      </div>
    </div>
  );
};
