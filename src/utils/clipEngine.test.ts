import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateViralScore,
  getScoreCategory,
  formatTimestamp,
  findActiveWord,
  transformCaptionCasing,
  trimClip,
  mergeClips,
  generateSocialSharePayload,
  TranscriptWord,
} from './clipEngine';

test('calculateViralScore computes weighted score and clamps correctly', () => {
  // Test perfect metrics
  const scoreHigh = calculateViralScore(100, 100, 100, 100);
  assert.equal(scoreHigh, 99); // Clamped at 99

  // Test minimum metrics
  const scoreLow = calculateViralScore(10, 10, 10, 10);
  assert.equal(scoreLow, 50); // Clamped at 50

  // Test realistic mix: hook=90, pacing=80, retention=95, sentiment=85
  // 90*0.4=36, 95*0.3=28.5, 80*0.15=12, 85*0.15=12.75 -> 89.25 -> 89
  const scoreNormal = calculateViralScore(90, 80, 95, 85);
  assert.equal(scoreNormal, 89);
});

test('getScoreCategory classifies score correctly into tiers', () => {
  const elite = getScoreCategory(94);
  assert.equal(elite.tier, 'elite');
  assert.equal(elite.label.includes('Ultra'), true);

  const high = getScoreCategory(82);
  assert.equal(high.tier, 'high');

  const moderate = getScoreCategory(65);
  assert.equal(moderate.tier, 'moderate');
});

test('formatTimestamp formats seconds into mm:ss accurately', () => {
  assert.equal(formatTimestamp(0), '00:00');
  assert.equal(formatTimestamp(45), '00:45');
  assert.equal(formatTimestamp(75), '01:15');
  assert.equal(formatTimestamp(360), '06:00');
  assert.equal(formatTimestamp(45.67, true), '00:45.6');
  assert.equal(formatTimestamp(-5), '00:00');
});

test('findActiveWord identifies current word based on playback timestamp', () => {
  const words: TranscriptWord[] = [
    { id: '1', word: 'The', start: 0.0, end: 0.5 },
    { id: '2', word: 'secret', start: 0.6, end: 1.2 },
    { id: '3', word: 'to', start: 1.3, end: 1.5 },
    { id: '4', word: 'scale', start: 1.6, end: 2.2 },
  ];

  // At 0.8s, word 'secret' should be active
  const match1 = findActiveWord(words, 0.8);
  assert.equal(match1.word?.word, 'secret');
  assert.equal(match1.index, 1);

  // At 1.4s, word 'to' should be active
  const match2 = findActiveWord(words, 1.4);
  assert.equal(match2.word?.word, 'to');
  assert.equal(match2.index, 2);

  // Before beginning
  const matchEarly = findActiveWord(words, -0.5);
  assert.equal(matchEarly.word?.word, 'The');

  // Past the end
  const matchLate = findActiveWord(words, 10.0);
  assert.equal(matchLate.word?.word, 'scale');
});

test('transformCaptionCasing modifies subtitle strings cleanly', () => {
  assert.equal(transformCaptionCasing('stop wasting time', 'uppercase'), 'STOP WASTING TIME');
  assert.equal(transformCaptionCasing('STOP WASTING TIME', 'lowercase'), 'stop wasting time');
  assert.equal(transformCaptionCasing('stop wasting time', 'capitalize'), 'Stop Wasting Time');
});

test('trimClip trims duration, shifts timestamps and trims words properly', () => {
  const dummyClip: any = {
    id: 'c1',
    title: 'Test Clip',
    hook: 'Test Hook',
    category: 'Business',
    startTime: 100,
    endTime: 130,
    duration: 30,
    viralScore: 92,
    viralReasons: ['High retention'],
    thumbnailUrl: '',
    videoUrl: '',
    speakerName: 'Speaker',
    faceTrackingCoordinates: { x: 0, y: 0, width: 50, height: 50 },
    words: [
      { id: 'w1', word: 'First', start: 0.0, end: 2.0 },
      { id: 'w2', word: 'Middle', start: 5.0, end: 8.0 },
      { id: 'w3', word: 'Last', start: 22.0, end: 25.0 },
    ],
  };

  // Trim 4s from start, 10s from end -> window [4, 20]
  const trimmed = trimClip(dummyClip, 4, 20);
  assert.equal(trimmed.startTime, 104);
  assert.equal(trimmed.endTime, 120);
  assert.equal(trimmed.duration, 16);
  // Word 'First' [0,2] should be excluded, 'Middle' [5,8] retained, 'Last' [22,25] excluded
  assert.equal(trimmed.words.length, 1);
  assert.equal(trimmed.words[0].word, 'Middle');
  // Middle starts at 5-4 = 1.0s relative
  assert.equal(trimmed.words[0].start, 1.0);
});

test('mergeClips combines multiple short clips into a continuous sequence', () => {
  const clip1: any = {
    id: 'c1',
    title: 'Part 1',
    hook: 'Hook One',
    category: 'Business',
    startTime: 0,
    endTime: 10,
    duration: 10,
    viralScore: 90,
    viralReasons: ['Reason 1'],
    thumbnailUrl: 'thumb1.jpg',
    videoUrl: 'video1.mp4',
    speakerName: 'Alex',
    faceTrackingCoordinates: { x: 10, y: 10, width: 40, height: 40 },
    words: [
      { id: 'w1', word: 'Start', start: 0.0, end: 2.0 },
      { id: 'w2', word: 'Here', start: 3.0, end: 5.0 },
    ],
  };

  const clip2: any = {
    id: 'c2',
    title: 'Part 2',
    hook: 'Hook Two',
    category: 'Business',
    startTime: 20,
    endTime: 35,
    duration: 15,
    viralScore: 94,
    viralReasons: ['Reason 2'],
    thumbnailUrl: 'thumb2.jpg',
    videoUrl: 'video2.mp4',
    speakerName: 'Alex',
    faceTrackingCoordinates: { x: 10, y: 10, width: 40, height: 40 },
    words: [
      { id: 'w3', word: 'Second', start: 0.0, end: 3.0 },
      { id: 'w4', word: 'Finish', start: 4.0, end: 7.0 },
    ],
  };

  const merged = mergeClips([clip1, clip2]);
  assert.equal(merged.duration, 25); // 10 + 15
  assert.equal(merged.viralScore, 92); // (90 + 94) / 2
  assert.equal(merged.words.length, 4);
  // Word in clip2 should be offset by clip1's duration (10s)
  assert.equal(merged.words[2].word, 'Second');
  assert.equal(merged.words[2].start, 10.0);
  assert.equal(merged.words[3].start, 14.0);
});

test('generateSocialSharePayload generates formatted captions and deep links', () => {
  const dummyClip: any = {
    id: 'c1',
    title: 'Stop Selling Time',
    hook: 'Charge 10x',
    category: 'Business',
    speakerName: 'Alex Hormozi',
  };

  const tiktok = generateSocialSharePayload(dummyClip, 'tiktok');
  assert.equal(tiktok.platform, 'tiktok');
  assert.equal(tiktok.caption.includes('Charge 10x'), true);
  assert.equal(tiktok.caption.includes('#ClipFlowAI'), true);
  assert.equal(tiktok.shareUrl.includes('tiktok.com'), true);

  const youtube = generateSocialSharePayload(dummyClip, 'youtube');
  assert.equal(youtube.shareUrl.includes('studio.youtube.com'), true);
});
