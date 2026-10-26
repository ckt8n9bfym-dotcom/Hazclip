import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardHub } from './components/DashboardHub';
import { ClipGrid } from './components/ClipGrid';
import { ClipEditor } from './components/ClipEditor';
import { ExportModal } from './components/ExportModal';
import { ComparisonModal } from './components/ComparisonModal';
import { MergeModal } from './components/MergeModal';
import { AuthModal } from './components/AuthModal';
import { ProcessingTracker } from './components/ProcessingTracker';
import { SAMPLE_PROJECTS, ProjectSource } from './data/mockProjects';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  ClipSegment,
  CaptionStyleConfig,
  BrandingConfig,
} from './utils/clipEngine';
import { Sparkles, Youtube, CheckCircle2, AlertCircle } from 'lucide-react';

function AppContent() {
  const { user, isAuthenticated, saveUserClip } = useAuth();

  // Current active project (defaults to Hormozi masterclass so user immediately has rich clips to test)
  const [currentProject, setCurrentProject] = useState<ProjectSource>(SAMPLE_PROJECTS[0]);

  // Current view: 'dashboard' | 'editor'
  const [activeView, setActiveView] = useState<'dashboard' | 'editor'>('dashboard');

  // Currently selected clip in the editor
  const [selectedClip, setSelectedClip] = useState<ClipSegment>(SAMPLE_PROJECTS[0].clips[0]);

  // Processing state for real or simulated video ingestion
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(1);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingMessage, setProcessingMessage] = useState('');
  const [processingTitle, setProcessingTitle] = useState('');
  const [processingChannel, setProcessingChannel] = useState('');
  const [processingThumbnail, setProcessingThumbnail] = useState('');
  const [isRealYouTubeProcessing, setIsRealYouTubeProcessing] = useState(false);

  // Success / Notice Banner
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  // Modals state
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [mergeCandidates, setMergeCandidates] = useState<ClipSegment[]>([]);

  const [exportTargetClip, setExportTargetClip] = useState<ClipSegment>(SAMPLE_PROJECTS[0].clips[0]);
  const [exportCaptionConfig, setExportCaptionConfig] = useState<CaptionStyleConfig | undefined>();
  const [exportBrandingConfig, setExportBrandingConfig] = useState<BrandingConfig | undefined>();

  // Ingestion Hub view toggle inside dashboard
  const [showIngestionForm, setShowIngestionForm] = useState(false);

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 6000);
  };

  // Start processing: Real YouTube fetch or uploaded file
  const handleStartProcessing = async (source: {
    type: 'upload' | 'youtube' | 'preset';
    title: string;
    url?: string;
    file?: File;
    preset?: ProjectSource;
  }) => {
    setIsProcessing(true);
    setProcessingStep(1);
    setProcessingProgress(8);

    if (source.type === 'youtube' && source.url) {
      setIsRealYouTubeProcessing(true);
      setProcessingTitle('Resolving YouTube Stream...');
      setProcessingChannel('Connecting to YouTube API...');
      setProcessingThumbnail('');
      setProcessingMessage('Fetching YouTube metadata, author details, and 48kHz audio track...');

      let progressTimer: NodeJS.Timeout | null = null;
      let currentProg = 8;

      progressTimer = setInterval(() => {
        currentProg += Math.floor(Math.random() * 4) + 2;
        if (currentProg > 92) currentProg = 92;
        setProcessingProgress(currentProg);

        if (currentProg < 25) {
          setProcessingStep(1);
          setProcessingMessage('Connecting to YouTube servers and fetching video details...');
        } else if (currentProg < 55) {
          setProcessingStep(2);
          setProcessingMessage('Extracting official timed transcripts & word-level timestamp alignments...');
        } else if (currentProg < 85) {
          setProcessingStep(3);
          setProcessingMessage('Gemini AI: Analyzing viral retention hooks, emotional punches & scroll-stoppers...');
        } else {
          setProcessingStep(4);
          setProcessingMessage('Smart Face Tracking: Calculating 9:16 vertical crop and bouncy karaoke subtitles...');
        }
      }, 350);

      try {
        // First fast pass: fetch metadata to show preview immediately
        fetch('/api/youtube/details', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: source.url }),
        })
          .then((r) => r.json())
          .then((data) => {
            if (data.metadata) {
              setProcessingTitle(data.metadata.title);
              setProcessingChannel(data.metadata.author);
              setProcessingThumbnail(data.metadata.thumbnail);
            }
          })
          .catch(() => {});

        // Main processing call
        const response = await fetch('/api/youtube/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: source.url }),
        });

        if (progressTimer) clearInterval(progressTimer);

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to process YouTube video');
        }

        const result = await response.json();
        setProcessingProgress(100);
        setProcessingStep(4);
        setProcessingMessage('Viral clips generated successfully!');

        setTimeout(() => {
          setIsProcessing(false);
          setIsRealYouTubeProcessing(false);
          if (result.project && result.project.clips && result.project.clips.length > 0) {
            setCurrentProject(result.project);
            setSelectedClip(result.project.clips[0]);
            setShowIngestionForm(false);
            // Save clips to user account
            result.project.clips.forEach((c: ClipSegment) => saveUserClip(c));
            showNotification(
              'success',
              `🎉 Successfully processed "${result.project.title}"! ${result.project.clips.length} viral 9:16 clips generated with Gemini AI.`
            );
          }
        }, 500);
      } catch (err) {
        if (progressTimer) clearInterval(progressTimer);
        setIsProcessing(false);
        setIsRealYouTubeProcessing(false);
        console.error('Processing error:', err);
        showNotification(
          'error',
          `Processing failed: ${(err as Error).message}. Please verify the YouTube link.`
        );
      }
      return;
    }

    // Local file upload handling
    setIsRealYouTubeProcessing(false);
    setProcessingTitle(source.title);
    setProcessingChannel(user?.name ? `${user.name} Upload` : 'Local Video Upload');
    setProcessingThumbnail('');
    setProcessingMessage('Extracting 48kHz audio track for vocal isolation...');

    let localVideoUrl = '';
    if (source.file) {
      localVideoUrl = URL.createObjectURL(source.file);
    }

    const interval = setInterval(() => {
      setProcessingProgress((prev) => {
        const next = prev + 5;
        if (next < 25) {
          setProcessingStep(1);
          setProcessingMessage('Extracting 48kHz audio track and isolating background music...');
        } else if (next < 55) {
          setProcessingStep(2);
          setProcessingMessage('Running Whisper AI speech-to-text with word-level alignment...');
        } else if (next < 85) {
          setProcessingStep(3);
          setProcessingMessage('AI Curation: Scoring viral retention hooks and punchy 3-word openers...');
        } else if (next < 100) {
          setProcessingStep(4);
          setProcessingMessage('Smart Face Tracking: Calculating 9:16 dynamic bounding boxes...');
        } else {
          clearInterval(interval);
          setIsProcessing(false);

          const baseClips = source.preset ? source.preset.clips : SAMPLE_PROJECTS[0].clips;
          const updatedClips: ClipSegment[] = baseClips.map((clip, idx) => ({
            ...clip,
            id: `clip-new-${Date.now()}-${idx}`,
            videoUrl: localVideoUrl || clip.videoUrl,
            title: idx === 0 ? `Hook: ${source.title}` : clip.title,
          }));

          const newProj: ProjectSource = {
            id: `proj-${Date.now()}`,
            title: source.title || 'Repurposed Long-Form Stream',
            channel: source.type === 'upload' ? `${user?.name || 'Creator'} Upload` : 'Repurposed Stream',
            sourceType: source.type === 'upload' ? 'upload' : 'youtube',
            sourceUrl: source.url || '',
            thumbnail:
              source.preset?.thumbnail ||
              'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80',
            duration: 1840,
            uploadDate: new Date().toISOString().split('T')[0],
            clips: updatedClips,
          };

          setCurrentProject(newProj);
          setShowIngestionForm(false);
          updatedClips.forEach((c) => saveUserClip(c));
          showNotification(
            'success',
            `🎉 "${newProj.title}" sliced into ${updatedClips.length} vertical clips!`
          );
          return 100;
        }
        return next;
      });
    }, 180);
  };

  const handleSelectPreset = (preset: ProjectSource) => {
    setCurrentProject(preset);
    setShowIngestionForm(false);
    showNotification('info', `Switched to "${preset.title}".`);
  };

  const handleEditClip = (clip: ClipSegment) => {
    setSelectedClip(clip);
    setActiveView('editor');
  };

  const handleQuickExport = (clip: ClipSegment) => {
    setExportTargetClip(clip);
    saveUserClip(clip);
    setIsExportModalOpen(true);
  };

  const handleEditorExport = (
    clip: ClipSegment,
    captionConfig: CaptionStyleConfig,
    brandingConfig: BrandingConfig
  ) => {
    setExportTargetClip(clip);
    setExportCaptionConfig(captionConfig);
    setExportBrandingConfig(brandingConfig);
    saveUserClip(clip);
    setIsExportModalOpen(true);
  };

  const handleExportAll = () => {
    if (currentProject.clips.length > 0) {
      setExportTargetClip(currentProject.clips[0]);
      currentProject.clips.forEach((c) => saveUserClip(c));
      setIsExportModalOpen(true);
    }
  };

  const handleOpenMerge = (clipsToMerge: ClipSegment[]) => {
    setMergeCandidates(clipsToMerge);
    setIsMergeModalOpen(true);
  };

  const handleOpenMergedEditor = (mergedClip: ClipSegment) => {
    setSelectedClip(mergedClip);
    saveUserClip(mergedClip);
    setActiveView('editor');
  };

  const handleExportMerged = (mergedClip: ClipSegment) => {
    setExportTargetClip(mergedClip);
    saveUserClip(mergedClip);
    setIsExportModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-purple-600 selection:text-white">
      {/* Global Navigation Bar */}
      <Navbar
        onNewProject={() => {
          setActiveView('dashboard');
          setShowIngestionForm(true);
        }}
        onOpenComparison={() => setIsComparisonModalOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        activeView={activeView}
        onNavigateHome={() => {
          setActiveView('dashboard');
          setShowIngestionForm(false);
        }}
        currentClipTitle={selectedClip?.title}
      />

      {/* Floating Notification Banner */}
      {notification && (
        <div className="fixed top-18 inset-x-0 z-50 flex justify-center px-4 pointer-events-none animate-in fade-in slide-in-from-top-4 duration-200">
          <div
            className={`pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-2xl backdrop-blur-md border ${
              notification.type === 'success'
                ? 'border-emerald-500/40 bg-zinc-900/95 text-emerald-300 shadow-emerald-950/40'
                : notification.type === 'error'
                ? 'border-rose-500/40 bg-zinc-900/95 text-rose-300 shadow-rose-950/40'
                : 'border-purple-500/40 bg-zinc-900/95 text-purple-300 shadow-purple-950/40'
            }`}
          >
            {notification.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            {notification.type === 'error' && <AlertCircle className="h-4 w-4 text-rose-400" />}
            {notification.type === 'info' && <Sparkles className="h-4 w-4 text-purple-400" />}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Main App Content */}
      <main className="flex-1">
        {/* VIEW 1: DASHBOARD VIEW */}
        {activeView === 'dashboard' && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            {/* If Ingestion Form is active or toggled */}
            {(showIngestionForm || isProcessing) && (
              <div className="space-y-6">
                {isProcessing ? (
                  <ProcessingTracker
                    currentStep={processingStep}
                    progress={processingProgress}
                    statusMessage={processingMessage}
                    videoTitle={processingTitle}
                    videoChannel={processingChannel}
                    videoThumbnail={processingThumbnail}
                    isRealYouTube={isRealYouTubeProcessing}
                  />
                ) : (
                  <div className="relative">
                    <DashboardHub
                      onStartProcessing={handleStartProcessing}
                      isProcessing={isProcessing}
                      onSelectExistingPreset={handleSelectPreset}
                    />
                  </div>
                )}
              </div>
            )}

            {/* If not currently in processing state, render the Project Clips Grid */}
            {!isProcessing && (
              <div className="space-y-6">
                {!showIngestionForm && (
                  <ClipGrid
                    project={currentProject}
                    onEditClip={handleEditClip}
                    onQuickExport={handleQuickExport}
                    onExportAll={handleExportAll}
                    onBackToUpload={() => setShowIngestionForm(true)}
                    onOpenMergeModal={handleOpenMerge}
                    onQuickShare={handleQuickExport}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: SPLIT-SCREEN 9:16 EDITOR WORKSPACE */}
        {activeView === 'editor' && selectedClip && (
          <ClipEditor
            clip={selectedClip}
            onBack={() => setActiveView('dashboard')}
            onExport={handleEditorExport}
          />
        )}
      </main>

      {/* Export Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        clip={exportTargetClip}
        captionConfig={exportCaptionConfig}
        brandingConfig={exportBrandingConfig}
      />

      {/* Multi-Clip Merge Modal */}
      <MergeModal
        isOpen={isMergeModalOpen}
        onClose={() => setIsMergeModalOpen(false)}
        selectedClips={mergeCandidates}
        onOpenMergedEditor={handleOpenMergedEditor}
        onExportMerged={handleExportMerged}
      />

      {/* Opus Clip Feature Comparison Modal */}
      <ComparisonModal
        isOpen={isComparisonModalOpen}
        onClose={() => setIsComparisonModalOpen(false)}
      />

      {/* User Authentication & Account Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
