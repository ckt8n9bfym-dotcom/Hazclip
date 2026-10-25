import React, { useState } from 'react';
import {
  X,
  Layers,
  ArrowUp,
  ArrowDown,
  Trash2,
  Sliders,
  Download,
  Film,
  Sparkles,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { ClipSegment, mergeClips, formatTimestamp } from '../utils/clipEngine';

interface MergeModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedClips: ClipSegment[];
  onOpenMergedEditor: (mergedClip: ClipSegment) => void;
  onExportMerged: (mergedClip: ClipSegment) => void;
}

export const MergeModal: React.FC<MergeModalProps> = ({
  isOpen,
  onClose,
  selectedClips: initialClips,
  onOpenMergedEditor,
  onExportMerged,
}) => {
  const [clips, setClips] = useState<ClipSegment[]>(initialClips);
  const [transition, setTransition] = useState<'cut' | 'crossfade' | 'fade-black'>('cut');
  const [mergedTitle, setMergedTitle] = useState(
    initialClips.length > 0
      ? `Merged Reel: ${initialClips.map((c) => c.hook).slice(0, 2).join(' + ')}`
      : 'Merged Viral Sequence'
  );

  // Sync when initialClips changes
  React.useEffect(() => {
    setClips(initialClips);
    if (initialClips.length > 0) {
      setMergedTitle(`Merged Reel: ${initialClips.map((c) => c.hook).slice(0, 2).join(' + ')}`);
    }
  }, [initialClips]);

  if (!isOpen) return null;

  const totalDuration = clips.reduce((sum, c) => sum + c.duration, 0);

  const moveClip = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= clips.length) return;
    const updated = [...clips];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setClips(updated);
  };

  const removeClip = (id: string) => {
    if (clips.length <= 1) {
      alert('You need at least 1 clip in the sequence');
      return;
    }
    setClips(clips.filter((c) => c.id !== id));
  };

  const handleProceedToEditor = () => {
    const merged = mergeClips(clips, mergedTitle);
    onOpenMergedEditor(merged);
    onClose();
  };

  const handleProceedToExport = () => {
    const merged = mergeClips(clips, mergedTitle);
    onExportMerged(merged);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-7 shadow-2xl shadow-purple-950/50 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          aria-label="Close merge sequence modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Merge Clips Into Long-Form Short
            </h3>
            <p className="text-xs text-zinc-400">
              Combine multiple highlights into a continuous narrative sequence with synced subtitles
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Custom Sequence Title */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Merged Reel Title
            </label>
            <input
              type="text"
              value={mergedTitle}
              onChange={(e) => setMergedTitle(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
            />
          </div>

          {/* Sequence Order List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Clip Playback Sequence ({clips.length} Clips)
              </label>
              <div className="flex items-center gap-1 text-xs text-purple-400 font-mono">
                <Clock className="h-3.5 w-3.5" />
                <span>Total: {formatTimestamp(totalDuration)}</span>
              </div>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {clips.map((clip, idx) => (
                <div
                  key={clip.id}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 transition-colors hover:border-purple-500/40"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-purple-500/20 text-[11px] font-black text-purple-300 border border-purple-500/30">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate max-w-xs">
                        {clip.title}
                      </h4>
                      <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                        <span className="text-yellow-400 font-semibold">{clip.hook}</span>
                        <span>•</span>
                        <span>{Math.round(clip.duration)}s</span>
                        <span>•</span>
                        <span>Score: {clip.viralScore}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => moveClip(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1 rounded text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
                      title="Move earlier"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => moveClip(idx, 'down')}
                      disabled={idx === clips.length - 1}
                      className="p-1 rounded text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
                      title="Move later"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => removeClip(clip.id)}
                      className="p-1 rounded text-zinc-500 hover:text-rose-400 transition-colors ml-1"
                      title="Remove from sequence"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transition Style Selector */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
              Inter-Clip Transition
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'cut', label: 'Jump Cut', sub: 'Fast pacing (TikTok)' },
                { id: 'crossfade', label: 'Cross-Dissolve', sub: 'Smooth flow' },
                { id: 'fade-black', label: 'Fade Black', sub: 'Dramatic pause' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTransition(t.id as any)}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition-all ${
                    transition === t.id
                      ? 'border-purple-500 bg-purple-500/20 text-white'
                      : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="text-xs font-bold">{t.label}</span>
                  <span className="text-[10px] text-zinc-500">{t.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Watermark Free Notice */}
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-400">
            <ShieldCheck className="h-4 w-4 flex-shrink-0" />
            <span>Merged video exports with 0 watermarks and continuous subtitles</span>
          </div>

          {/* Action CTAs */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleProceedToEditor}
              className="flex items-center justify-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/10 py-2.5 text-xs font-bold text-purple-300 hover:bg-purple-500/20 hover:text-white transition-all"
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Edit in 9:16 Studio</span>
            </button>

            <button
              onClick={handleProceedToExport}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-purple-600/25 hover:from-purple-500 hover:to-indigo-500 transition-all active:scale-95"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Merged (0 Watermark)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
