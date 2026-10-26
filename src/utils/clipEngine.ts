export interface TranscriptWord {
  id: string;
  word: string;
  start: number;
  end: number;
  highlight?: boolean;
}

export interface ClipSegment {
  id: string;
  title: string;
  hook: string;
  category: 'Business' | 'Tech' | 'Mindset' | 'Story' | 'Hot Take';
  startTime: number;
  endTime: number;
  duration: number;
  viralScore: number;
  viralReasons: string[];
  thumbnailUrl: string;
  videoUrl: string;
  speakerName: string;
  faceTrackingCoordinates: {
    x: number; // percentage from left
    y: number; // percentage from top
    width: number; // percentage width
    height: number; // percentage height
  };
  words: TranscriptWord[];
  youtubeVideoId?: string;
}

export type CaptionPreset = 'hormozi' | 'classic' | 'neon' | 'minimalist';
export type CaptionPosition = 'top' | 'center' | 'bottom';
export type TextCasing = 'uppercase' | 'capitalize' | 'lowercase';
export type FramingMode = 'face-track' | 'split-duo' | 'full-frame';

export interface CaptionStyleConfig {
  preset: CaptionPreset;
  fontSize: number; // px
  position: CaptionPosition;
  casing: TextCasing;
  highlightColor: string;
  backgroundColor: string;
  showSpeakerName: boolean;
  bouncyAnimation: boolean;
}

export interface BrandingConfig {
  watermarkFree: boolean; // Always true
  creatorHandle: string;
  topBannerText: string;
  showTopBanner: boolean;
  accentColor: string;
  logoUrl?: string;
  showLogo: boolean;
}

export interface TrimConfig {
  trimStart: number; // offset in seconds from start of clip
  trimEnd: number; // offset in seconds from start of clip
}

export interface MergedSequenceConfig {
  id: string;
  title: string;
  clipIds: string[];
  transition: 'cut' | 'crossfade' | 'fade-black';
  totalDuration: number;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  savedClipIds: string[];
  totalExports: number;
  watermarkFreeMinutes: number;
  createdAt: string;
}

/**
 * Calculates a viral score between 50 and 99 based on video metrics.
 */
export function calculateViralScore(
  hookStrength: number, // 0 - 100
  pacingScore: number, // 0 - 100
  retentionSpike: number, // 0 - 100
  sentimentPunch: number // 0 - 100
): number {
  const weighted =
    hookStrength * 0.4 +
    retentionSpike * 0.3 +
    pacingScore * 0.15 +
    sentimentPunch * 0.15;
  const clamped = Math.max(50, Math.min(99, Math.round(weighted)));
  return clamped;
}

/**
 * Categorize viral score for badge color & label
 */
export function getScoreCategory(score: number): {
  tier: 'elite' | 'high' | 'moderate';
  color: string;
  badgeBg: string;
  textColor: string;
  label: string;
} {
  if (score >= 90) {
    return {
      tier: 'elite',
      color: '#10b981', // emerald-500
      badgeBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      textColor: 'text-emerald-400',
      label: 'Ultra Viral (Top 1%)',
    };
  }
  if (score >= 75) {
    return {
      tier: 'high',
      color: '#f59e0b', // amber-500
      badgeBg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
      textColor: 'text-amber-400',
      label: 'High Potential',
    };
  }
  return {
    tier: 'moderate',
    color: '#8b5cf6', // violet-500
    badgeBg: 'bg-violet-500/10 border-violet-500/30 text-violet-400',
    textColor: 'text-violet-400',
    label: 'Standard Clip',
  };
}

/**
 * Formats time in seconds to mm:ss or mm:ss.f format
 */
export function formatTimestamp(seconds: number, includeDecimals = false): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const formattedMins = mins.toString().padStart(2, '0');
  const formattedSecs = secs.toString().padStart(2, '0');

  if (includeDecimals) {
    const tenths = Math.floor((seconds % 1) * 10);
    return `${formattedMins}:${formattedSecs}.${tenths}`;
  }
  return `${formattedMins}:${formattedSecs}`;
}

/**
 * Finds the active word in a transcript for a given playback time
 */
export function findActiveWord(
  words: TranscriptWord[],
  currentTime: number
): { index: number; word: TranscriptWord | null } {
  if (!words || words.length === 0) {
    return { index: -1, word: null };
  }

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (currentTime >= w.start && currentTime <= w.end) {
      return { index: i, word: w };
    }
    // If between words, return the nearest previous word if small gap
    if (i < words.length - 1 && currentTime > w.end && currentTime < words[i + 1].start) {
      return { index: i, word: w };
    }
  }

  // Fallback: if past the end, return last word; if before start, return first
  if (currentTime > words[words.length - 1].end) {
    return { index: words.length - 1, word: words[words.length - 1] };
  }
  if (currentTime < words[0].start) {
    return { index: 0, word: words[0] };
  }

  return { index: -1, word: null };
}

/**
 * Formats caption text according to casing preferences
 */
export function transformCaptionCasing(text: string, casing: TextCasing): string {
  switch (casing) {
    case 'uppercase':
      return text.toUpperCase();
    case 'lowercase':
      return text.toLowerCase();
    case 'capitalize':
      return text
        .split(' ')
        .map(
          (w) =>
            w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join(' ');
    default:
      return text;
  }
}

/**
 * Returns rendering presets for dynamic captions
 */
export function getPresetStyles(preset: CaptionPreset): {
  containerClass: string;
  wordActiveClasses: string;
  wordInactiveClasses: string;
  fontFamily: string;
} {
  switch (preset) {
    case 'hormozi':
      return {
        containerClass:
          'font-black tracking-tight text-stroke-sm drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] uppercase',
        wordActiveClasses:
          'bg-yellow-400 text-zinc-950 px-2 py-0.5 rounded shadow-[0_0_20px_rgba(250,204,21,0.8)] scale-110 inline-block font-black border-2 border-black transform transition-transform duration-100',
        wordInactiveClasses: 'text-white/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]',
        fontFamily: 'Impact, Arial Black, sans-serif',
      };
    case 'neon':
      return {
        containerClass: 'font-extrabold tracking-wider uppercase',
        wordActiveClasses:
          'text-cyan-300 drop-shadow-[0_0_14px_rgba(6,182,212,1)] scale-105 inline-block font-black transition-all',
        wordInactiveClasses: 'text-fuchsia-300/80 drop-shadow-[0_0_4px_rgba(217,70,239,0.5)]',
        fontFamily: 'system-ui, sans-serif',
      };
    case 'minimalist':
      return {
        containerClass: 'font-medium tracking-normal',
        wordActiveClasses: 'text-white font-bold bg-white/20 px-1.5 py-0.5 rounded backdrop-blur-sm',
        wordInactiveClasses: 'text-zinc-400',
        fontFamily: 'Inter, system-ui, sans-serif',
      };
    case 'classic':
    default:
      return {
        containerClass: 'font-bold tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]',
        wordActiveClasses: 'text-purple-400 underline decoration-purple-400 decoration-2 font-black',
        wordInactiveClasses: 'text-zinc-200',
        fontFamily: 'system-ui, sans-serif',
      };
  }
}

/**
 * Trims a clip to specified start and end offsets and filters transcript words.
 */
export function trimClip(
  clip: ClipSegment,
  trimStart: number,
  trimEnd: number
): ClipSegment {
  const safeStart = Math.max(0, Math.min(trimStart, clip.duration - 0.5));
  const safeEnd = Math.max(safeStart + 0.5, Math.min(trimEnd, clip.duration));
  const newDuration = safeEnd - safeStart;

  // Filter words that fall within the trimmed window and adjust their relative timing
  const trimmedWords: TranscriptWord[] = clip.words
    .filter((w) => w.end >= safeStart && w.start <= safeEnd)
    .map((w) => ({
      ...w,
      start: Math.max(0, parseFloat((w.start - safeStart).toFixed(2))),
      end: Math.max(0.1, parseFloat((w.end - safeStart).toFixed(2))),
    }));

  return {
    ...clip,
    startTime: parseFloat((clip.startTime + safeStart).toFixed(2)),
    endTime: parseFloat((clip.startTime + safeEnd).toFixed(2)),
    duration: parseFloat(newDuration.toFixed(2)),
    words: trimmedWords,
  };
}

/**
 * Merges multiple short clips into a single continuous clip.
 */
export function mergeClips(
  clips: ClipSegment[],
  mergedTitle?: string
): ClipSegment {
  if (!clips || clips.length === 0) {
    throw new Error('At least one clip is required to merge');
  }
  if (clips.length === 1) {
    return clips[0];
  }

  let runningOffset = 0;
  const mergedWords: TranscriptWord[] = [];
  const mergedReasons: string[] = [];

  for (let i = 0; i < clips.length; i++) {
    const c = clips[i];
    for (const w of c.words) {
      mergedWords.push({
        id: `m-${c.id}-${w.id}`,
        word: w.word,
        start: parseFloat((w.start + runningOffset).toFixed(2)),
        end: parseFloat((w.end + runningOffset).toFixed(2)),
        highlight: w.highlight,
      });
    }
    mergedReasons.push(...c.viralReasons);
    runningOffset += c.duration;
  }

  const avgViralScore = Math.round(
    clips.reduce((sum, c) => sum + c.viralScore, 0) / clips.length
  );

  return {
    id: `merged-${Date.now()}`,
    title:
      mergedTitle ||
      `Merged: ${clips.map((c) => c.hook).slice(0, 2).join(' + ')} (${clips.length} Parts)`,
    hook: `${clips[0].hook} & More`,
    category: clips[0].category,
    startTime: clips[0].startTime,
    endTime: clips[clips.length - 1].endTime,
    duration: parseFloat(runningOffset.toFixed(2)),
    viralScore: avgViralScore,
    viralReasons: Array.from(new Set(mergedReasons)).slice(0, 4),
    thumbnailUrl: clips[0].thumbnailUrl,
    videoUrl: clips[0].videoUrl,
    speakerName: clips[0].speakerName,
    faceTrackingCoordinates: clips[0].faceTrackingCoordinates,
    words: mergedWords,
  };
}

/**
 * Prepares social sharing metadata and deep link URLs for exported clips
 */
export function generateSocialSharePayload(
  clip: ClipSegment,
  platform: 'tiktok' | 'instagram' | 'youtube'
): {
  platform: string;
  title: string;
  caption: string;
  hashtags: string[];
  shareUrl: string;
} {
  const baseHashtags = ['#ClipFlowAI', '#OpusClipAlternative', '#Shorts', '#ViralClips'];
  const categoryTag = `#${clip.category || 'Content'}`;
  const hashtags = [...baseHashtags, categoryTag, `#${clip.speakerName.replace(/\s+/g, '')}`];

  const fullCaption = `🔥 ${clip.hook}: ${clip.title}\n\nGenerated with ClipFlow AI (0 Watermarks)\n\n${hashtags.join(' ')}`;

  let shareUrl = '';
  switch (platform) {
    case 'youtube':
      shareUrl = `https://studio.youtube.com/channel/upload?description=${encodeURIComponent(
        fullCaption
      )}&title=${encodeURIComponent(clip.title)}`;
      break;
    case 'tiktok':
      shareUrl = `https://www.tiktok.com/upload?caption=${encodeURIComponent(fullCaption)}`;
      break;
    case 'instagram':
      shareUrl = `https://www.instagram.com/reels/create/?caption=${encodeURIComponent(
        fullCaption
      )}`;
      break;
  }

  return {
    platform,
    title: clip.title,
    caption: fullCaption,
    hashtags,
    shareUrl,
  };
}
