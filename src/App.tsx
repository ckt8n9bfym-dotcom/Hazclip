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

function AppContent() {
  const { user, isAuthenticated, saveUserClip } = useAuth();

  // Current active project (defaults to Hormozi masterclass so user immediately has rich clips to test)
  const [currentProject, setCurrentProject] = useState<ProjectSource>(SAMPLE_PROJECTS[0]);

  // Current view: 'dashboard' | 'editor'
  const [activeView, setActiveView] = useState<'dashboard' | 'editor'>('dashboard');

  // Currently selected clip in the editor
  const [selectedClip, setSelectedClip] = useState<ClipSegment>(SAMPLE_PROJECTS[0].clips[0]);

  // Processing state for simulated or real video ingestion
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(1);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingMessage, setProcessingMessage] = useState('');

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

  // Start processing simulation when uploading file or pasting URL
  const handleStartProcessing = (source: {
    type: 'upload' | 'youtube' | 'preset';
    title: string;
    url?: string;
    file?: File;
    preset?: ProjectSource;
  }) => {
    setIsProcessing(true);
    setProcessingStep(1);
    setProcessingProgress(5);
    setProcessingMessage('Extracting 48kHz audio track for vocal isolation...');

    // If user uploaded an actual file, create an object URL for it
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

          // Configure newly sliced project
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
            channel: source.type === 'upload' ? `${user?.name || 'Local Creator'} Upload` : 'YouTube Stream',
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
          // Associate newly created clips with current user account
          updatedClips.forEach((c) => saveUserClip(c));
          return 100;
        }
        return next;
      });
    }, 180);
  };

  const handleSelectPreset = (preset: ProjectSource) => {
    setCurrentProject(preset);
    setShowIngestionForm(false);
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

        {/* VIEW 2: 9:16 VERTICAL EDITOR WORKSPACE */}
        {activeView === 'editor' && selectedClip && (
          <ClipEditor
            clip={selectedClip}
            onBack={() => setActiveView('dashboard')}
            onExport={handleEditorExport}
          />
        )}
      </main>

      {/* High-Resolution Export Modal with Social Publishing */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        clip={exportTargetClip}
        captionConfig={exportCaptionConfig}
        brandingConfig={exportBrandingConfig}
      />

      {/* Multi-Clip Merge Sequence Modal */}
      <MergeModal
        isOpen={isMergeModalOpen}
        onClose={() => setIsMergeModalOpen(false)}
        selectedClips={mergeCandidates}
        onOpenMergedEditor={handleOpenMergedEditor}
        onExportMerged={handleExportMerged}
      />

      {/* User Authentication & Account Profile Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Transparent Opus Clip Comparison Modal */}
      <ComparisonModal
        isOpen={isComparisonModalOpen}
        onClose={() => setIsComparisonModalOpen(false)}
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
