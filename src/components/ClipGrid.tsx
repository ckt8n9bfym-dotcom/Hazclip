import React, { useState } from 'react';
import {
  Sparkles,
  Flame,
  Filter,
  Download,
  Share2,
  SlidersHorizontal,
  ShieldCheck,
  ArrowLeft,
  Video,
  Layers,
  CheckSquare,
  Square,
  X,
} from 'lucide-react';
import { ClipSegment } from '../utils/clipEngine';
import { ClipCard } from './ClipCard';
import { ProjectSource } from '../data/mockProjects';

interface ClipGridProps {
  project: ProjectSource;
  onEditClip: (clip: ClipSegment) => void;
  onQuickExport: (clip: ClipSegment) => void;
  onExportAll: () => void;
  onBackToUpload: () => void;
  onOpenMergeModal: (selectedClips: ClipSegment[]) => void;
  onQuickShare: (clip: ClipSegment) => void;
}

export const ClipGrid: React.FC<ClipGridProps> = ({
  project,
  onEditClip,
  onQuickExport,
  onExportAll,
  onBackToUpload,
  onOpenMergeModal,
  onQuickShare,
}) => {
  const [filterScore, setFilterScore] = useState<'all' | '90' | '80'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedClipIds, setSelectedClipIds] = useState<string[]>([]);

  const filteredClips = project.clips.filter((clip) => {
    if (filterScore === '90' && clip.viralScore < 90) return false;
    if (filterScore === '80' && clip.viralScore < 80) return false;
    if (selectedCategory !== 'all' && clip.category !== selectedCategory) return false;
    return true;
  });

  const categories = ['all', ...Array.from(new Set(project.clips.map((c) => c.category)))];

  const handleToggleSelect = (clipId: string) => {
    setSelectedClipIds((prev) =>
      prev.includes(clipId) ? prev.filter((id) => id !== clipId) : [...prev, clipId]
    );
  };

  const handleSelectAll = () => {
    if (selectedClipIds.length === filteredClips.length) {
      setSelectedClipIds([]);
    } else {
      setSelectedClipIds(filteredClips.map((c) => c.id));
    }
  };

  const selectedClipsObjects = project.clips.filter((c) =>
    selectedClipIds.includes(c.id)
  );

  return (
    <div className="space-y-6">
      {/* Top Project Bar & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 backdrop-blur-xl">
        <div className="flex items-start gap-4">
          <button
            onClick={onBackToUpload}
            className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors"
            aria-label="Back to Ingestion Hub"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300 border border-purple-500/30 uppercase">
                AI Sliced Project
              </span>
              <span className="text-xs text-zinc-400">
                {project.clips.length} Vertical Clips Generated
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight mt-1 line-clamp-1">
              {project.title}
            </h2>
          </div>
        </div>

        {/* Global Batch Action Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={onExportAll}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-950/40 hover:from-emerald-500 hover:to-teal-500 transition-all active:scale-95"
            aria-label="Export all clips"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export All (0 Watermarks)</span>
          </button>
        </div>
      </div>

      {/* MULTI-CLIP MERGE FLOATING ACTION BANNER */}
      {selectedClipIds.length >= 2 && (
        <div className="sticky top-20 z-30 flex items-center justify-between rounded-xl border border-purple-500/50 bg-purple-950/90 p-4 backdrop-blur-md shadow-2xl shadow-purple-950/50 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">
                {selectedClipIds.length} Short Clips Selected
              </h4>
              <p className="text-[11px] text-zinc-300">
                Ready to merge into a single seamless continuous sequence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedClipIds([])}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-white"
            >
              Clear
            </button>
            <button
              onClick={() => onOpenMergeModal(selectedClipsObjects)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-purple-600/30 hover:from-purple-400 hover:to-indigo-400 transition-all active:scale-95"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Merge Selected ({selectedClipIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Filter, Select Mode & Viral Score Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        {/* Score filter tabs */}
        <div className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/60 p-1">
          <button
            onClick={() => setFilterScore('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              filterScore === 'all'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            All Clips ({project.clips.length})
          </button>
          <button
            onClick={() => setFilterScore('90')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              filterScore === '90'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Flame className="h-3 w-3 fill-current text-emerald-400" />
            <span>Viral 90+ Hits</span>
          </button>
          <button
            onClick={() => setFilterScore('80')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              filterScore === '80'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Trending 80+
          </button>
        </div>

        {/* Multi-Select & Category Filter */}
        <div className="flex items-center gap-3">
          {/* Multi-Select Toggle */}
          <button
            onClick={handleSelectAll}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            {selectedClipIds.length === filteredClips.length && filteredClips.length > 0 ? (
              <CheckSquare className="h-3.5 w-3.5 text-purple-400" />
            ) : (
              <Square className="h-3.5 w-3.5 text-zinc-500" />
            )}
            <span>Select To Merge</span>
          </button>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto py-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  selectedCategory === cat
                    ? 'border border-purple-500/40 bg-purple-500/20 text-purple-300'
                    : 'border border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 9:16 Clips Grid */}
      {filteredClips.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
          {filteredClips.map((clip) => (
            <ClipCard
              key={clip.id}
              clip={clip}
              onEditClip={onEditClip}
              onQuickExport={onQuickExport}
              isSelected={selectedClipIds.includes(clip.id)}
              onToggleSelect={handleToggleSelect}
              onQuickShare={onQuickShare}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-12 text-center">
          <Flame className="h-8 w-8 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-white">No clips match this filter</h3>
          <p className="text-xs text-zinc-400 mt-1">Try switching to 'All Clips'</p>
          <button
            onClick={() => {
              setFilterScore('all');
              setSelectedCategory('all');
            }}
            className="mt-4 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-bold text-zinc-200 hover:bg-zinc-700"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Watermark Free Advantage Footer Note */}
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">
              No Watermarks. No Export Limits. No Hidden Subscription.
            </h4>
            <p className="text-[11px] text-zinc-400">
              Unlike Opus Clip which adds large watermarks and caps free users at 60 mins/month, ClipFlow AI gives you full 1080p & 4K exports for free.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
