import React from 'react';
import { Sparkles, ShieldCheck, Video, HelpCircle, Film } from 'lucide-react';

interface NavbarProps {
  onNewProject: () => void;
  onOpenComparison: () => void;
  onOpenAuth: () => void;
  activeView: 'dashboard' | 'editor';
  onNavigateHome: () => void;
  currentClipTitle?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNewProject,
  onOpenComparison,
  onOpenAuth,
  activeView,
  onNavigateHome,
  currentClipTitle,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-90"
            aria-label="ClipFlow AI Home"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-violet-500 shadow-lg shadow-indigo-500/25">
              <Film className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black tracking-tight text-white">
                  ClipFlow<span className="text-purple-400">AI</span>
                </span>
                <span className="rounded bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-purple-300 border border-purple-500/30">
                  PRO FREE
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-normal">
                Zero Watermark Opus Clip Alternative
              </p>
            </div>
          </button>

          {activeView === 'editor' && currentClipTitle && (
            <div className="hidden md:flex items-center pl-4 border-l border-zinc-800 text-xs text-zinc-400 truncate max-w-xs">
              <span className="truncate">Editing: <strong className="text-zinc-200">{currentClipTitle}</strong></span>
            </div>
          )}
        </div>

        {/* Right Action Pill & CTAs */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          {/* Watermark Free Guarantee Pill */}
          <button
            onClick={onOpenComparison}
            className="hidden sm:flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition-colors"
            title="ClipFlow applies 0 watermarks and exports in 1080p/4K completely free"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>0 Watermarks Guaranteed</span>
          </button>

          {/* Compare vs Opus Modal Trigger */}
          <button
            onClick={onOpenComparison}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/80 transition-all"
            aria-label="Compare with Opus Clip"
          >
            <HelpCircle className="h-3.5 w-3.5 text-zinc-400" />
            <span className="hidden md:inline">vs Opus Clip</span>
          </button>

          {/* New Ingestion Button */}
          <button
            onClick={onNewProject}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-purple-600/20 hover:from-purple-500 hover:to-indigo-500 transition-all active:scale-95"
            aria-label="Create New Clips"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Repurpose Video</span>
          </button>

          {/* User Profile / Auth Button */}
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 hover:border-purple-500/50 hover:bg-zinc-800 transition-all"
            aria-label="Account Settings"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 text-[11px] font-bold text-white shadow-sm">
              A
            </div>
            <span className="hidden md:inline">Account</span>
          </button>
        </div>
      </div>
    </header>
  );
};
